-- AlterTable
ALTER TABLE "MapScene" ADD COLUMN     "imageAt" TIMESTAMP(3),
ADD COLUMN     "version" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "MapShare" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "target" TEXT NOT NULL,
    "campaignId" TEXT,
    "sceneId" TEXT,
    "canEdit" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MapShare_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MapPresence" (
    "sceneId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "x" DOUBLE PRECISION,
    "y" DOUBLE PRECISION,
    "action" TEXT NOT NULL DEFAULT '',
    "tokenId" TEXT,
    "dragX" DOUBLE PRECISION,
    "dragY" DOUBLE PRECISION,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "MapPresence_pkey" PRIMARY KEY ("sceneId","userId")
);

-- CreateIndex
CREATE UNIQUE INDEX "MapShare_token_key" ON "MapShare"("token");

-- CreateIndex
CREATE UNIQUE INDEX "MapShare_ownerId_target_key" ON "MapShare"("ownerId", "target");

-- CreateIndex
CREATE INDEX "MapPresence_sceneId_updatedAt_idx" ON "MapPresence"("sceneId", "updatedAt");

-- AddForeignKey
ALTER TABLE "MapShare" ADD CONSTRAINT "MapShare_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MapShare" ADD CONSTRAINT "MapShare_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MapShare" ADD CONSTRAINT "MapShare_sceneId_fkey" FOREIGN KEY ("sceneId") REFERENCES "MapScene"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MapPresence" ADD CONSTRAINT "MapPresence_sceneId_fkey" FOREIGN KEY ("sceneId") REFERENCES "MapScene"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MapPresence" ADD CONSTRAINT "MapPresence_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

