-- Tormenta 20 "Jogo do Ano": atributos deixam a escala 3-18 (com modificador,
-- herança do D&D) e passam a guardar o próprio valor, que começa em 0.
-- Fichas existentes são convertidas pelo modificador antigo: 10 -> 0, 14 -> 2,
-- 8 -> -1. É a conversão que preserva o bônus que a ficha já aplicava.
UPDATE "TormentaSheet" SET
  "forca" = FLOOR(("forca" - 10) / 2.0),
  "des"   = FLOOR(("des"   - 10) / 2.0),
  "con"   = FLOOR(("con"   - 10) / 2.0),
  "int"   = FLOOR(("int"   - 10) / 2.0),
  "sab"   = FLOOR(("sab"   - 10) / 2.0),
  "car"   = FLOOR(("car"   - 10) / 2.0)
WHERE "forca" >= 3 AND "des" >= 3 AND "con" >= 3 AND "int" >= 3 AND "sab" >= 3 AND "car" >= 3;

ALTER TABLE "TormentaSheet" ALTER COLUMN "forca" SET DEFAULT 0;
ALTER TABLE "TormentaSheet" ALTER COLUMN "des"   SET DEFAULT 0;
ALTER TABLE "TormentaSheet" ALTER COLUMN "con"   SET DEFAULT 0;
ALTER TABLE "TormentaSheet" ALTER COLUMN "int"   SET DEFAULT 0;
ALTER TABLE "TormentaSheet" ALTER COLUMN "sab"   SET DEFAULT 0;
ALTER TABLE "TormentaSheet" ALTER COLUMN "car"   SET DEFAULT 0;
