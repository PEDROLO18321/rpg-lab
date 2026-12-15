"use client";

import { useState } from "react";
import { Cpu, X } from "lucide-react";
import { CYBERWARE, CYBERWARE_MAP, CYBER_CATEGORY_LABEL, cyberwareToSheetItem, rollHumanityLoss, slotsFree } from "@/lib/cyberpunk/cyberware";
import { THERAPY } from "@/lib/cyberpunk/gear";
import { currentEmp, rollDice } from "@/lib/cyberpunk/rules";
import { Badge, Button, Empty, IconButton, Note, Panel, Select, Stat } from "@/components/kit";
import { vars } from "../parts";
import { clamp, type TabProps } from "../sheetModel";

const CATEGORIES = Array.from(new Set(CYBERWARE.map((c) => c.category)));

export function CyberwareTab({ sh, patch, push }: TabProps) {
  const [pick, setPick] = useState("");
  const [charge, setCharge] = useState(true);
  const installedKeys = sh.cyberware.map((c) => c.key);
  const totalHl = sh.cyberware.reduce((n, c) => n + c.humanityLoss, 0);
  const def = CYBERWARE_MAP[pick];

  function install(rolled: boolean) {
    if (!def) return;
    const hl = rolled ? rollHumanityLoss(def) : def.hl;
    const item = cyberwareToSheetItem(def, crypto.randomUUID(), hl);
    patch({
      cyberware: [...sh.cyberware, item],
      humanity: clamp(sh.humanity - hl, -100, sh.humanityMax),
      ...(charge ? { eurobucks: Math.max(0, sh.eurobucks - def.cost) } : {}),
    });
    push({
      label: `Perda de Humanidade · ${def.name}`, total: hl, sides: 6,
      detail: rolled ? `HL ${def.hlDice || "fixa"} → ${hl}` : `HL fixa ${hl}`, tone: hl > 0 ? "fail" : undefined,
    });
    setPick("");
  }

  function therapy(t: (typeof THERAPY)[number]) {
    const m = /(\d+d\d+)/.exec(t.regains);
    const gain = m ? rollDice(m[1]) : null;
    patch({
      eurobucks: Math.max(0, sh.eurobucks - t.cost),
      ...(gain ? { humanity: clamp(sh.humanity + gain.total, -100, sh.humanityMax) } : {}),
    });
    push({
      label: `Terapia · ${t.name}`, total: gain?.total ?? 0, sides: 6,
      detail: gain ? `${m![1]} → [${gain.dice.join(", ")}] (DV ${t.dv})` : `${t.regains} (DV ${t.dv})`, tone: "success",
    });
  }

  return (
    <div className="k-split" style={vars({ "--k-aside": "380px" })}>
      <div className="k-stack" style={vars({ "--k-gap": "var(--sp-6)" })}>
        <div className="k-grid" style={vars({ "--k-min": "150px" })}>
          <Stat accent label="Humanidade" value={`${sh.humanity}/${sh.humanityMax}`} />
          <Stat label="EMP atual" value={`${currentEmp(sh.humanity)}/${sh.emp}`} />
          <Stat label="Perda em implantes" value={totalHl} />
        </div>

        <Panel title="Implantes" eyebrow="Chrome instalado">
          <div className="k-stack">
            {sh.cyberware.length === 0 && <Empty icon={<Cpu />} title="Só carne e osso">Nenhum implante instalado. Quando fizer um upgrade, ele aparece aqui.</Empty>}
            {sh.cyberware.map((c) => {
              const free = CYBERWARE_MAP[c.key]?.provides ? slotsFree(c.key, installedKeys) : null;
              return (
                <div key={c.id} className="cpx-row">
                  <div className="cpx-row__body">
                    <p className="cpx-row__name">{c.name}</p>
                    <div className="k-row" style={vars({ "--k-gap": "var(--sp-2)" })}>
                      <Badge>{CYBER_CATEGORY_LABEL[c.category as keyof typeof CYBER_CATEGORY_LABEL] ?? c.category}</Badge>
                      <Badge tone="brand">HL {c.humanityLoss}</Badge>
                      <Badge>{c.cost} eb</Badge>
                      {free !== null && <Badge tone="accent">{free} espaço(s) livre(s)</Badge>}
                    </div>
                    {c.notes && <p className="k-text">{c.notes}</p>}
                  </div>
                  <IconButton size="sm" label={`Remover ${c.name} (a Humanidade perdida não volta)`} onClick={() => patch({ cyberware: sh.cyberware.filter((x) => x.id !== c.id) })}><X /></IconButton>
                </div>
              );
            })}
          </div>
        </Panel>
      </div>

      <div className="k-stack" style={vars({ "--k-gap": "var(--sp-6)" })}>
        <Panel title="Instalar peça" tone="glow">
          <div className="k-stack">
            <Select aria-label="Escolher ciberware" value={pick} onChange={(e) => setPick(e.target.value)}>
              <option value="">Escolher peça…</option>
              {CATEGORIES.map((cat) => (
                <optgroup key={cat} label={CYBER_CATEGORY_LABEL[cat]}>
                  {CYBERWARE.filter((c) => c.category === cat).map((c) => <option key={c.key} value={c.key}>{c.name} · {c.cost} eb</option>)}
                </optgroup>
              ))}
            </Select>
            {def && <p className="k-text">{def.desc} <b>HL {def.hlDice || def.hl}</b> (fixa {def.hl})</p>}
            <label className="cpx-check"><input type="checkbox" checked={charge} onChange={(e) => setCharge(e.target.checked)} /> Descontar o preço dos eurobucks</label>
            <div className="cpx-actions">
              <Button variant="primary" onClick={() => install(true)} disabled={!def}>Instalar e rolar a perda</Button>
              <Button onClick={() => install(false)} disabled={!def}>Instalar com HL fixa</Button>
            </div>
          </div>
        </Panel>

        <Panel title="Terapia" eyebrow="Recuperar Humanidade">
          <div className="k-stack">
            <p className="k-text">Cada sessão custa eurobucks e exige um teste do terapeuta. Devolve Humanidade até o máximo.</p>
            {THERAPY.map((t) => (
              <div key={t.key} className="k-row k-row--between">
                <span className="k-text" style={{ flex: "1 1 180px" }}><b style={{ color: "var(--text)" }}>{t.name}</b> · {t.cost} eb · DV {t.dv} · {t.regains}</span>
                <Button size="sm" onClick={() => therapy(t)} disabled={sh.eurobucks < t.cost}>Fazer sessão</Button>
              </div>
            ))}
            {sh.eurobucks < Math.min(...THERAPY.map((t) => t.cost)) && <Note>Sem eurobucks para nenhuma sessão agora.</Note>}
          </div>
        </Panel>
      </div>
    </div>
  );
}
