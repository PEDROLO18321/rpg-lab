import { describe, it, expect } from "vitest";
import { generateLevel1Build, pickLevelUpChoice, trainedFromBuild } from "@/lib/tormenta/autoGenerate";
import { buildLevelUpPlan, nextAttributeIncreaseAmount, type ChosenPower } from "@/lib/tormenta/leveling";
import { finalAttrsFor } from "@/lib/tormenta/creation";
import { unmetRequirements } from "@/lib/tormenta/sheetRules";
import { CLASSES } from "@/lib/tormenta/classes";

// "Crie Para Mim" do Tormenta: subir automaticamente até o 20 nunca pode
// escolher um poder cujo pré-requisito ainda não foi cumprido — era o erro
// "Veneno Persistente exige: 8º nível, Veneno Potente." no meio da geração.
describe("progressão automática do Tormenta respeita pré-requisitos", () => {
  for (const cls of CLASSES) {
    it(`${cls.name}: 1 → 20 sem poder bloqueado (20 heróis)`, () => {
      for (let run = 0; run < 20; run++) {
        const build = generateLevel1Build({ classId: cls.id });
        let attrs = finalAttrsFor(build.attrBases, build.raceId, build);
        let owned: ChosenPower[] = [];
        let spells = [...build.selectedSpells];
        const ctx = { trained: trainedFromBuild(build), godId: build.godId ?? null };
        let level = 1;
        while (level < 20) {
          const plan = buildLevelUpPlan(build.classId, build.pathId ?? null, level);
          if (!plan) break;
          const c = pickLevelUpChoice(build.classId, build.pathId ?? null, plan, attrs, owned, spells, build.schoolsChosen ?? [], ctx);
          if (c.power.special !== "attribute-increase") {
            const unmet = unmetRequirements(c.power, { attrs, trained: ctx.trained, level: plan.toLevel, owned, godId: ctx.godId });
            expect(unmet, `${cls.name} nível ${plan.toLevel}: ${c.power.name}`).toEqual([]);
          }
          if (c.attrKey) attrs = { ...attrs, [c.attrKey]: attrs[c.attrKey] + nextAttributeIncreaseAmount(owned, c.attrKey) };
          owned = [...owned, { level: plan.toLevel, id: c.power.id, name: c.power.name, category: c.power.category, description: c.power.description, prerequisite: c.power.prerequisite, classId: c.power.classId, attrKey: c.attrKey }];
          spells = [...spells, ...c.newSpells];
          level = plan.toLevel;
        }
        expect(level).toBe(20);
      }
    });
  }
});
