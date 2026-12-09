-- Itens personalizados na ficha e rolagens nos itens da campanha.
ALTER TABLE "Character" ADD COLUMN "customItems" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "DndCampaignItem" ADD COLUMN "rolls" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "TormentaCampaignItem" ADD COLUMN "rolls" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "CthulhuCampaignItem" ADD COLUMN "rolls" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "OrdemItem" ADD COLUMN "rolls" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "StarWarsCampaignItem" ADD COLUMN "rolls" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "CyberpunkCampaignItem" ADD COLUMN "rolls" JSONB NOT NULL DEFAULT '[]';
