#!/usr/bin/env bash
# ─── Cópia única dos dados: Neon → RDS ───────────────────────────────────────
# Rodar UMA vez, na EC2, por Session Manager (o RDS não aceita conexão de fora
# da VPC):
#   sudo /opt/rpg-lab/migrar-neon.sh
# Pede a URL do Neon sem mostrar na tela (não fica no histórico nem no `ps`).
# Usa a URL direta do Neon (sem "-pooler" no host): o pg_dump não funciona
# bem pelo pooler.
set -euo pipefail

DIR=/opt/rpg-lab
# shellcheck source=/dev/null
source "$DIR/stack.env"
PG_IMAGE=postgres:18

read -rsp "URL do Neon (postgresql://...): " NEON_URL; echo
[ -n "$NEON_URL" ] || { echo "URL vazia" >&2; exit 1; }

DB_SECRET="$(aws secretsmanager get-secret-value --region "$AWS_REGION" \
  --secret-id "$DB_SECRET_ARN" --query SecretString --output text)"
RDS_URL="postgresql://$(jq -r .username <<<"$DB_SECRET"):$(jq -r '.password | @uri' <<<"$DB_SECRET")@${DB_HOST}:${DB_PORT}/${DB_NAME}?sslmode=verify-full&sslrootcert=/certs/rds-global-bundle.pem"
export NEON_URL RDS_URL

# --env sem valor: o docker pega da variável exportada, nada vai para a linha de comando.
pg() { docker run --rm -i --env NEON_URL --env RDS_URL --env SQL -v "$DIR/certs:/certs:ro" "$PG_IMAGE" "$@"; }
# sql <NEON_URL|RDS_URL> "<consulta>": a URL e a consulta vão por variável de ambiente.
sql() { export SQL="$2"; pg sh -c "psql \"\$$1\" -v ON_ERROR_STOP=1 -Atc \"\$SQL\""; }

# App parado durante a cópia: ninguém escreve no meio, e o pool de conexões
# não fica apontando para tabelas recriadas. Volta a subir ao sair, com ou sem erro.
compose() { docker compose --env-file "$DIR/compose.env" -f "$DIR/docker-compose.yml" "$@"; }
if [ -f "$DIR/compose.env" ]; then
  compose stop app
  trap 'compose start app >/dev/null 2>&1 || true' EXIT
fi

TABELAS="$(sql RDS_URL "select count(*) from information_schema.tables where table_schema='public'")"
if [ "$TABELAS" != "0" ]; then
  echo
  echo "ATENÇÃO: o banco RDS já tem $TABELAS tabela(s)."
  echo "Continuar APAGA tudo que está no RDS e põe a cópia do Neon no lugar."
  echo "O Neon não é alterado."
  read -rp "Digite APAGAR para continuar: " OK
  [ "$OK" = "APAGAR" ] || { echo "Cancelado."; exit 1; }
  sql RDS_URL "DROP SCHEMA public CASCADE; CREATE SCHEMA public;" >/dev/null
fi

echo "Copiando (pg_dump do Neon → pg_restore no RDS, numa transação só)..."
pg sh -c 'pg_dump --format=custom --no-owner --no-privileges "$NEON_URL" \
  | pg_restore --no-owner --no-privileges --single-transaction --exit-on-error -d "$RDS_URL"'

echo "Conferindo contagens:"
for T in User Character Campaign _prisma_migrations; do
  A="$(sql NEON_URL "select count(*) from \"$T\"")"
  B="$(sql RDS_URL "select count(*) from \"$T\"")"
  printf '  %-20s Neon=%-6s RDS=%-6s %s\n' "$T" "$A" "$B" "$([ "$A" = "$B" ] && echo ok || echo DIFERENTE)"
done
echo "Pronto. O site já está usando os dados copiados."
