import { useDndEdition } from "@/lib/dnd/edition";
import type { AbilityKey } from "@/lib/dnd/races";
import type { WeaponEntry } from "@/lib/dnd/items";

// ── Types ─────────────────────────────────────────────────────────────────

type DescData = {
  alignment?: string;
  age?: string; height?: string; weight?: string;
  eyes?: string; skin?: string; hair?: string;
  personalityTrait?: string; ideal?: string; bond?: string; flaw?: string;
  backstory?: string;
  languages?: string[];
};

type WeaponAttack = { id: string; name: string; w: WeaponEntry; atkMod: number; dmgMod: number };

interface Props {
  characterName: string;
  playerName: string;
  raceName: string;
  classDisplay: string;
  level: number;
  backgroundName: string;
  alignmentLabel: string;
  xp: number;
  scores: Record<AbilityKey, number>;
  profBonus: number;
  proficientSaves: string[];
  proficientSkills: Set<string>;
  expertiseSkills: Set<string>;
  ac: number;
  initiative: number;
  speed: number;
  hpMax: number;
  hpCurrent: number;
  hpTemp: number;
  hitDiceType: string;
  hitDiceTotal: number;
  hitDiceAvailable: number;
  deathSavesSuccess: number;
  deathSavesFailure: number;
  inspiration: boolean;
  weaponAttacks: WeaponAttack[];
  equipment: { id: string; itemName: string; quantity: number; equipped: boolean }[];
  currency: { cp: number; sp: number; ep: number; gp: number; pp: number };
  features: { id: string; name: string; source: string | null }[];
  armorProficiencies: string[];
  weaponProficiencies: string[];
  toolProficiencies: string[];
  desc: DescData;
  isCaster: boolean;
  spellAbilityLabel: string;
  spellSaveDC: number;
  spellAttackBonus: number;
  maxSlots: Record<string, number>;
  slotsUsedCount: Record<string, number>;
  spells: { id: string; spellName: string; level: number; prepared: boolean }[];
}

const ABILITY_LONG: Record<AbilityKey, string> = {
  str: "Força", dex: "Destreza", con: "Constituição",
  int: "Inteligência", wis: "Sabedoria", cha: "Carisma",
};
const SKILL_LIST: { name: string; ability: AbilityKey }[] = [
  { name: "Acrobacia",         ability: "dex" },
  { name: "Arcanismo",         ability: "int" },
  { name: "Atletismo",         ability: "str" },
  { name: "Atuação",           ability: "cha" },
  { name: "Enganação",         ability: "cha" },
  { name: "Furtividade",       ability: "dex" },
  { name: "História",          ability: "int" },
  { name: "Intimidação",       ability: "cha" },
  { name: "Intuição",          ability: "wis" },
  { name: "Investigação",      ability: "int" },
  { name: "Adestrar Animais",  ability: "wis" },
  { name: "Medicina",          ability: "wis" },
  { name: "Natureza",          ability: "int" },
  { name: "Percepção",         ability: "wis" },
  { name: "Persuasão",         ability: "cha" },
  { name: "Prestidigitação",   ability: "dex" },
  { name: "Religião",          ability: "int" },
  { name: "Sobrevivência",     ability: "wis" },
];

function mod(score: number) { return Math.floor((score - 10) / 2); }
function signed(n: number)  { return n >= 0 ? `+${n}` : `${n}`; }

function Box({ heading, children, wide }: { heading: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="dp-box" data-wide={wide || undefined}>
      <div className="dp-label">{heading}</div>
      <div className="dp-value">{children}</div>
    </div>
  );
}

function Title({ children }: { children: React.ReactNode }) {
  return <h2 className="dp-title">{children}</h2>;
}

// Folha de impressão: só aparece no @media print (classe .print-only). Preto
// sobre branco, em três páginas: números do jogo, história e magias.
export function DndPrintSheet(props: Props) {
  const edition = useDndEdition();
  const {
    characterName, playerName, raceName, classDisplay, level, backgroundName, alignmentLabel, xp,
    scores, profBonus, proficientSaves, proficientSkills, expertiseSkills,
    ac, initiative, speed, hpMax, hpCurrent, hpTemp,
    hitDiceType, hitDiceTotal, hitDiceAvailable, deathSavesSuccess, deathSavesFailure, inspiration,
    weaponAttacks, equipment, currency, features,
    armorProficiencies, weaponProficiencies, toolProficiencies,
    desc, isCaster, spellAbilityLabel, spellSaveDC, spellAttackBonus, maxSlots, slotsUsedCount, spells,
  } = props;

  const passivePerception = 10 + mod(scores.wis)
    + (proficientSkills.has("Percepção") ? profBonus : 0)
    + (expertiseSkills.has("Percepção") ? profBonus : 0);

  const bag = [
    ...equipment.filter((e) => e.equipped).map((e) => `${e.itemName}${e.quantity > 1 ? ` (×${e.quantity})` : ""} [equipado]`),
    ...equipment.filter((e) => !e.equipped).map((e) => `${e.itemName}${e.quantity > 1 ? ` (×${e.quantity})` : ""}`),
  ];

  const persona = [
    ["Traço de personalidade", desc.personalityTrait], ["Ideal", desc.ideal],
    ["Vínculo", desc.bond], ["Defeito", desc.flaw],
  ].filter((x): x is [string, string] => !!x[1]);
  const looks = [
    ["Idade", desc.age], ["Altura", desc.height], ["Peso", desc.weight],
    ["Olhos", desc.eyes], ["Pele", desc.skin], ["Cabelo", desc.hair],
  ].filter((x): x is [string, string] => !!x[1]);

  const cantrips = spells.filter((s) => s.level === 0);
  const byLevel = Object.keys(maxSlots).map(Number).sort((a, b) => a - b).map((lvl) => ({
    level: lvl,
    slots: maxSlots[String(lvl)] ?? 0,
    used: slotsUsedCount[String(lvl)] ?? 0,
    list: spells.filter((s) => s.level === lvl),
  }));
  const coins = (["pp", "gp", "ep", "sp", "cp"] as const).filter((c) => currency[c] > 0);
  const label: Record<string, string> = { pp: "PL", gp: "PO", ep: "PE", sp: "PP", cp: "PC" };

  return (
    <div className="print-only">
      <div className="dp-sheet">
        <header className="dp-head">
          <div>
            <div className="dp-label">Ficha Forge · {edition.name}</div>
            <h1>{characterName}</h1>
          </div>
          <div className="dp-head__side">
            <div>{classDisplay} · nível {level}</div>
            <div>{raceName} · {backgroundName}</div>
          </div>
        </header>

        <div className="dp-grid dp-grid--4">
          <Box heading="Jogador">{playerName}</Box>
          <Box heading="Alinhamento">{alignmentLabel}</Box>
          <Box heading="Experiência">{xp} XP</Box>
          <Box heading="Proficiência">{signed(profBonus)}</Box>
        </div>

        <div className="dp-grid dp-grid--6">
          <Box heading="Armadura">{ac}</Box>
          <Box heading="Iniciativa">{signed(initiative)}</Box>
          <Box heading="Deslocamento">{String(speed).replace(".", ",")} m</Box>
          <Box heading="Pontos de vida">{hpCurrent}/{hpMax}{hpTemp > 0 ? ` (+${hpTemp} temp.)` : ""}</Box>
          <Box heading="Dados de vida">{hitDiceAvailable}/{hitDiceTotal} {hitDiceType}</Box>
          <Box heading="Inspiração">{inspiration ? "Sim" : "Não"}</Box>
        </div>

        {deathSavesSuccess + deathSavesFailure > 0 && (
          <p className="dp-note">Testes contra a morte: {deathSavesSuccess}/3 sucessos · {deathSavesFailure}/3 falhas</p>
        )}

        <div className="dp-attrs">
          <div className="dp-attrs__col">
            {(Object.keys(scores) as AbilityKey[]).map((k) => (
              <div key={k} className="dp-box dp-attr">
                <div className="dp-label">{ABILITY_LONG[k]}</div>
                <b>{scores[k]}</b>
                <span>{signed(mod(scores[k]))}</span>
              </div>
            ))}
          </div>
          <div className="dp-stack">
            <div>
              <Title>Testes de resistência</Title>
              <div className="dp-list dp-list--3">
                {(Object.keys(scores) as AbilityKey[]).map((k) => {
                  const prof = proficientSaves.includes(ABILITY_LONG[k]);
                  return (
                    <div key={k}><i data-on={prof || undefined} /><b>{signed(mod(scores[k]) + (prof ? profBonus : 0))}</b> {ABILITY_LONG[k]}</div>
                  );
                })}
              </div>
            </div>
            <div>
              <Title>Perícias · percepção passiva {passivePerception}</Title>
              <div className="dp-list dp-list--2">
                {SKILL_LIST.map(({ name, ability }) => {
                  const prof = proficientSkills.has(name);
                  const exp = expertiseSkills.has(name);
                  return (
                    <div key={name}>
                      <i data-on={prof || exp || undefined} data-exp={exp || undefined} />
                      <b>{signed(mod(scores[ability]) + (prof ? profBonus : 0) + (exp ? profBonus : 0))}</b> {name} ({ABILITY_LONG[ability].slice(0, 3)})
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div>
          <Title>Ataques</Title>
          {weaponAttacks.length === 0 ? (
            <p className="dp-note">Nenhuma arma equipada.</p>
          ) : (
            <table className="dp-table">
              <thead><tr><th>Arma</th><th>Ataque</th><th>Dano e tipo</th></tr></thead>
              <tbody>
                {weaponAttacks.map((atk) => (
                  <tr key={atk.id}>
                    <td>{atk.name}</td>
                    <td>{signed(atk.atkMod)}</td>
                    <td>{atk.w.damage}{signed(atk.dmgMod)} · {atk.w.damageType}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="dp-grid dp-grid--bag">
          <div>
            <Title>Mochila</Title>
            <p className="dp-text">{bag.join(", ") || "—"}</p>
          </div>
          <div>
            <Title>Tesouro</Title>
            <p className="dp-text">{coins.length ? coins.map((c) => `${currency[c]} ${label[c]}`).join(" · ") : "—"}</p>
          </div>
        </div>

        <div>
          <Title>Idiomas e proficiências</Title>
          <p className="dp-text">
            {desc.languages && desc.languages.length > 0 && <><strong>Idiomas:</strong> {desc.languages.join(", ")}<br /></>}
            {armorProficiencies.length > 0 && <><strong>Armaduras:</strong> {armorProficiencies.join(", ")}<br /></>}
            {weaponProficiencies.length > 0 && <><strong>Armas:</strong> {weaponProficiencies.join(", ")}<br /></>}
            {toolProficiencies.length > 0 && <><strong>Ferramentas:</strong> {toolProficiencies.join(", ")}</>}
          </p>
        </div>

        {features.length > 0 && (
          <div>
            <Title>Características e habilidades</Title>
            <ul className="dp-text">
              {features.map((f) => <li key={f.id}><strong>{f.name}</strong>{f.source ? ` (${f.source})` : ""}</li>)}
            </ul>
          </div>
        )}

        {(persona.length > 0 || looks.length > 0 || desc.backstory) && (
          <section className="dp-page">
            <Title>Personalidade e história</Title>
            {persona.length > 0 && (
              <div className="dp-grid dp-grid--2">
                {persona.map(([k, v]) => <Box key={k} heading={k}>{v}</Box>)}
              </div>
            )}
            {looks.length > 0 && (
              <div className="dp-grid dp-grid--6">
                {looks.map(([k, v]) => <Box key={k} heading={k}>{v}</Box>)}
              </div>
            )}
            {desc.backstory && (
              <div className="dp-box">
                <div className="dp-label">História</div>
                <p className="dp-text dp-pre">{desc.backstory}</p>
              </div>
            )}
          </section>
        )}

        {isCaster && (
          <section className="dp-page">
            <Title>Magias</Title>
            <div className="dp-grid dp-grid--3">
              <Box heading="Habilidade de conjuração">{spellAbilityLabel}</Box>
              <Box heading="CD das magias">{spellSaveDC}</Box>
              <Box heading="Bônus de ataque">{signed(spellAttackBonus)}</Box>
            </div>
            {cantrips.length > 0 && (
              <div>
                <div className="dp-label">Truques</div>
                <p className="dp-text">{cantrips.map((s) => s.spellName).join(", ")}</p>
              </div>
            )}
            {byLevel.map(({ level: lvl, slots, used, list }) => (
              <div key={lvl} className="dp-box">
                <div className="dp-row">
                  <span className="dp-label">Nível {lvl}</span>
                  <span className="dp-text">Espaços: {slots - used}/{slots}</span>
                </div>
                <p className="dp-text">{list.length > 0 ? list.map((s) => `${s.spellName}${s.prepared ? " (preparada)" : ""}`).join(", ") : "—"}</p>
              </div>
            ))}
          </section>
        )}

        <footer className="dp-foot">Ficha Forge · ficha gerada digitalmente</footer>
      </div>
    </div>
  );
}
