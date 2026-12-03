-- Compartilhar a ficha como editor: a permissão do link, a de cada campanha, e
-- quando cada lado mexeu na ficha (para avisar o outro).
ALTER TABLE "Character"
  ADD COLUMN "shareCanEdit" BOOLEAN NOT NULL DEFAULT false,
  ADD COLUMN "playerEditedAt" TIMESTAMP(3),
  ADD COLUMN "masterEditedAt" TIMESTAMP(3);

ALTER TABLE "CampaignCharacter" ADD COLUMN "canEdit" BOOLEAN NOT NULL DEFAULT false;
