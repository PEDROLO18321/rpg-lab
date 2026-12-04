-- Cenas da mesa 2D (menu Mapa).
CREATE TABLE "MapScene" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "campaignId" TEXT,
    "name" TEXT NOT NULL,
    "board" JSONB NOT NULL DEFAULT '{}',
    "image" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MapScene_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "MapScene_ownerId_campaignId_idx" ON "MapScene"("ownerId", "campaignId");
CREATE INDEX "MapScene_campaignId_idx" ON "MapScene"("campaignId");
ALTER TABLE "MapScene" ADD CONSTRAINT "MapScene_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "MapScene" ADD CONSTRAINT "MapScene_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;
