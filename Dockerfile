# syntax=docker/dockerfile:1
# ─── Imagem de produção do Ficha Forge (AWS) ─────────────────────────────────────
# Dois alvos finais:
#   runner   → o site (servidor standalone do Next, sem node_modules inteiro)
#   migrator → aplica as migrations do Prisma e roda o seed; sobe e morre
# O build não fala com o banco: migração é passo separado (docs/DEPLOY-AWS.md).

ARG NODE_IMAGE=node:22-bookworm-slim

# ─── Dependências ────────────────────────────────────────────────────────────
FROM ${NODE_IMAGE} AS deps
WORKDIR /app
# openssl: o schema engine do Prisma (Rust) precisa dele para detectar a
# plataforma e falar TLS com o RDS.
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund

# ─── Build ───────────────────────────────────────────────────────────────────
FROM deps AS builder
WORKDIR /app
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
# O prisma.config.ts lê DATABASE_URL; o generate não conecta, só precisa de um
# valor sintaticamente válido. Nenhuma página consulta o banco no build.
RUN DATABASE_URL="postgresql://build:build@localhost:5432/build" npx prisma generate \
  && npx next build

# ─── Migrator ────────────────────────────────────────────────────────────────
FROM deps AS migrator
WORKDIR /app
ENV NODE_ENV=production
COPY prisma ./prisma
COPY prisma.config.ts ./
COPY --from=builder /app/generated ./generated
USER node
# Sobrescrito no compose para o seed: `npx tsx prisma/seed.ts`.
CMD ["npx", "prisma", "migrate", "deploy"]

# ─── Runner ──────────────────────────────────────────────────────────────────
FROM ${NODE_IMAGE} AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=builder --chown=node:node /app/public ./public
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=40s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
