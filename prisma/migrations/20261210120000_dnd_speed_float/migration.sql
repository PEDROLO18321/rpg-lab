-- Velocidade em metros: 7,5 m (anão, halfling, gnomo) não cabia em INTEGER.
-- Mudança só amplia o tipo; nenhum valor existente muda.
ALTER TABLE "DndSheet" ALTER COLUMN "speed" SET DATA TYPE DOUBLE PRECISION,
ALTER COLUMN "speed" SET DEFAULT 9;
