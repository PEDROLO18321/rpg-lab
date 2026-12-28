-- Espaços de personagem além do grátis por sistema (src/lib/access/quota.ts).
ALTER TABLE "User" ADD COLUMN "extraSlots" INTEGER NOT NULL DEFAULT 0;

-- Contador de tentativas compartilhado entre os servidores (src/lib/rateLimit.ts).
CREATE TABLE "RateLimit" (
    "key" TEXT NOT NULL,
    "count" INTEGER NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "RateLimit_pkey" PRIMARY KEY ("key")
);
CREATE INDEX "RateLimit_expiresAt_idx" ON "RateLimit"("expiresAt");

-- Erros do servidor para a conta principal ver (src/instrumentation.ts).
CREATE TABLE "ErrorLog" (
    "id" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "message" TEXT NOT NULL,
    "digest" TEXT,
    "method" TEXT,
    "path" TEXT,
    "route" TEXT,
    "kind" TEXT,
    "stack" TEXT,
    CONSTRAINT "ErrorLog_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ErrorLog_createdAt_idx" ON "ErrorLog"("createdAt");
