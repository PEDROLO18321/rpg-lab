#!/usr/bin/env bash
# ─── Deploy na EC2 ───────────────────────────────────────────────────────────
# Chamado pelo GitHub Actions via SSM (sem SSH), como root:
#   /opt/rpg-lab/deploy.sh <tag>
# Passos: monta os .env com segredos (Secrets Manager + Parameter Store), baixa
# as imagens do ECR, aplica migrations + seed, troca o app e espera o health
# check. Se a versão nova não ficar saudável, volta para a anterior.
set -euo pipefail

TAG="${1:?uso: deploy.sh <tag>}"
DIR=/opt/rpg-lab
cd "$DIR"

# stack.env: valores não secretos gravados pela CloudFormation na criação da EC2.
# shellcheck source=/dev/null
source "$DIR/stack.env"

REGISTRY="${ECR_URI%%/*}"
# Domínio próprio (parâmetro da stack) ou, sem domínio, <ip>.sslip.io.
SITE="$(aws ssm get-parameter --region "$AWS_REGION" --name "$SITE_PARAM" --query Parameter.Value --output text)"
[ "$SITE" = "auto" ] && SITE="${PUBLIC_IP//./-}.sslip.io"
umask 077

log() { echo "[deploy $(date -u +%H:%M:%S)] $*"; }

# ─── Segredos → app.env / migrate.env ────────────────────────────────────────
log "lendo segredos"
DB_SECRET="$(aws secretsmanager get-secret-value --region "$AWS_REGION" \
  --secret-id "$DB_SECRET_ARN" --query SecretString --output text)"
DB_USER="$(jq -r .username <<<"$DB_SECRET")"
DB_PASS="$(jq -r '.password | @uri' <<<"$DB_SECRET")"
DB_BASE="postgresql://${DB_USER}:${DB_PASS}@${DB_HOST}:${DB_PORT}/${DB_NAME}"

# Parâmetros do app em /rpg-lab/prod/* (AUTH_SECRET obrigatório; EMAIL_* e
# AUTH_GOOGLE_* opcionais). Aspas simples: o compose lê o valor literal.
PARAMS="$(aws ssm get-parameters-by-path --region "$AWS_REGION" \
  --path "$PARAM_PREFIX" --with-decryption --recursive \
  --query 'Parameters[].[Name,Value]' --output json)"
if ! jq -e --arg p "${PARAM_PREFIX}AUTH_SECRET" 'any(.[]; .[0] == $p)' <<<"$PARAMS" >/dev/null; then
  echo "ERRO: falta o parâmetro ${PARAM_PREFIX}AUTH_SECRET (ver docs/DEPLOY-AWS.md)" >&2
  exit 1
fi
if jq -e --arg q "'" 'any(.[]; .[1] | contains($q) or contains("\n"))' <<<"$PARAMS" >/dev/null; then
  echo "ERRO: algum parâmetro em $PARAM_PREFIX tem aspas simples ou quebra de linha" >&2
  exit 1
fi

{
  # O app valida o certificado do RDS (CA montado em /certs).
  echo "DATABASE_URL='${DB_BASE}?sslmode=verify-full'"
  echo "AUTH_URL='https://${SITE}'"
  jq -r --arg p "$PARAM_PREFIX" --arg q "'" '.[] | "\(.[0] | ltrimstr($p))=\($q)\(.[1])\($q)"' <<<"$PARAMS"
} > app.env.new
# O schema engine do Prisma (Rust) não entende verify-full; require cifra a
# conexão, que só existe dentro da VPC.
echo "DATABASE_URL='${DB_BASE}?sslmode=require'" > migrate.env.new
mv app.env.new app.env
mv migrate.env.new migrate.env

# Certificados da AWS para TLS com o RDS.
mkdir -p certs
if [ ! -s certs/rds-global-bundle.pem ] || [ -n "$(find certs/rds-global-bundle.pem -mtime +30)" ]; then
  curl -fsSL -o certs/rds-global-bundle.pem.new https://truststore.pki.rds.amazonaws.com/global/global-bundle.pem
  mv certs/rds-global-bundle.pem.new certs/rds-global-bundle.pem
fi
chmod 644 certs/rds-global-bundle.pem

# ─── Imagens ─────────────────────────────────────────────────────────────────
write_compose_env() {
  cat > compose.env <<EOF
APP_IMAGE=${ECR_URI}:app-$1
MIGRATE_IMAGE=${ECR_URI}:migrate-$1
SITE_ADDRESS=${SITE}
AWS_REGION=${AWS_REGION}
LOG_GROUP=${LOG_GROUP}
EOF
}
compose() { docker compose --env-file compose.env "$@"; }

log "login no ECR"
aws ecr get-login-password --region "$AWS_REGION" | docker login --username AWS --password-stdin "$REGISTRY" >/dev/null

PREV_TAG="$(cat current.tag 2>/dev/null || true)"
write_compose_env "$TAG"
log "baixando imagens $TAG"
compose pull app migrate

# ─── Banco ───────────────────────────────────────────────────────────────────
# Migration falhou = para aqui; o app antigo segue no ar.
log "aplicando migrations"
compose run --rm migrate
log "seed (idempotente: só insere o que falta)"
compose run --rm migrate npx tsx prisma/seed.ts

# ─── Troca do app ────────────────────────────────────────────────────────────
log "subindo app"
compose up -d --remove-orphans app caddy

wait_healthy() {
  local id status
  id="$(compose ps -q app)"
  for _ in $(seq 1 40); do
    status="$(docker inspect --format '{{.State.Health.Status}}' "$id" 2>/dev/null || echo missing)"
    [ "$status" = "healthy" ] && return 0
    sleep 3
  done
  return 1
}

if wait_healthy; then
  echo "$TAG" > current.tag
  docker image prune -af >/dev/null || true
  log "ok: https://${SITE} na versão $TAG"
else
  log "ERRO: versão $TAG não ficou saudável"
  compose logs --tail 80 app || true
  if [ -n "$PREV_TAG" ] && [ "$PREV_TAG" != "$TAG" ]; then
    log "voltando para $PREV_TAG"
    write_compose_env "$PREV_TAG"
    compose pull app
    compose up -d app
  fi
  exit 1
fi
