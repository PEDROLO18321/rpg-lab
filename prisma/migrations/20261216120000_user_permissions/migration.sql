-- Permissões por usuário: só o que foge do padrão definido em src/lib/access/features.ts.
ALTER TABLE "User" ADD COLUMN "permissions" JSONB NOT NULL DEFAULT '{}';
