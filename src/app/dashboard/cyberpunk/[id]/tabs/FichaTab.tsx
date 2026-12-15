"use client";

import { useRef, useState } from "react";
import { ImagePlus, Pencil, Check, Trash2, TrendingUp } from "lucide-react";
import { STATS, getRole, type StatKey } from "@/lib/cyberpunk/data";
import { netActionsForRank } from "@/lib/cyberpunk/netrunning";
import { roleRankCost } from "@/lib/cyberpunk/rules";
import { RollHistory } from "@/components/play/RollHistory";
import { DicePanel, type DiceResult } from "@/components/play/DicePanel";
import { PLAY_THEME } from "@/components/play/theme";
import { Button, Field, Input, Note, Orb, Panel } from "@/components/kit";
import { Nudge, vars } from "../parts";
import { autoModifier, clamp, type RollEntry, type TabProps } from "../sheetModel";

interface Props extends TabProps {
  log: RollEntry[];
  onClearLog: () => void;
  onDice: (r: DiceResult) => void;
}

function compressPortrait(file: File, done: (dataUrl: string) => void) {
  const reader = new FileReader();
  reader.onload = () => {
    const img = new window.Image();
    img.onload = () => {
      // 400px no maior lado: o servidor recusa retratos grandes (PORTRAIT_MAX).
      const scale = Math.min(1, 400 / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext("2d")?.drawImage(img, 0, 0, canvas.width, canvas.height);
      done(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.src = reader.result as string;
  };
  reader.readAsDataURL(file);
}

/** Painel de jogo: atributos roláveis, habilidade de papel, dados e histórico. */
export function FichaTab({ sh, patch, roll, log, onClearLog, onDice }: Props) {
  const [editing, setEditing] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const role = getRole(sh.role);
  const nextRankCost = roleRankCost(sh.roleRank + 1);

  function setStat(k: StatKey, v: number) {
    patch({ [k]: clamp(v, 1, 10) } as Partial<typeof sh>);
  }

  return (
    <div className="k-split" style={vars({ "--k-aside": "360px" })}>
      <div className="k-stack" style={vars({ "--k-gap": "var(--sp-6)" })}>
        <Panel
          title="Atributos" eyebrow={editing ? "Modo ajuste" : "Toque para rolar"}
          actions={
            <Button size="sm" variant={editing ? "primary" : "secondary"} icon={editing ? <Check /> : <Pencil />} aria-pressed={editing} onClick={() => setEditing((e) => !e)}>
              {editing ? "Pronto" : "Ajustar"}
            </Button>
          }
        >
          <div style={{ display: "grid", gap: "var(--sp-3)", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 120px), 1fr))" }}>
            {STATS.map((s) => {
              const v = sh[s.key];
              const mod = autoModifier(sh, s.key);
              return editing ? (
                <div key={s.key} className="cpx-edit" style={{ alignItems: "center" }}>
                  <span className="cpx-edit__label">{s.short}</span>
                  <Nudge label={s.name} value={v} onMinus={() => setStat(s.key, v - 1)} onPlus={() => setStat(s.key, v + 1)} minDisabled={v <= 1} plusDisabled={v >= 10} />
                </div>
              ) : (
                <Orb
                  key={s.key} label={`${s.short} · ${s.name}`} value={v} mod={mod !== 0 ? (mod > 0 ? `+${mod}` : mod) : undefined}
                  title={`${s.desc} Rola 1d10 + ${v}.`} onClick={() => roll(s.name, v, 0, { modifier: mod })}
                />
              );
            })}
          </div>
          <p className="k-small" style={{ marginTop: "var(--sp-3)" }}>
            O teste soma 1d10 ao valor. Ferimento e armadura entram sozinhos no modificador (selo no orbe).
          </p>

          {editing && (
            <div className="k-stack" style={{ marginTop: "var(--sp-4)" }}>
              <div className="k-grid" style={vars({ "--k-min": "180px" })}>
                <Field label="HP máximo" htmlFor="cp-hpmax">
                  <Input id="cp-hpmax" type="number" numeric min={1} max={200} value={sh.hpMax}
                    onChange={(e) => { const v = clamp(parseInt(e.target.value) || 1, 1, 200); patch({ hpMax: v, hpCurrent: Math.min(sh.hpCurrent, v) }); }} />
                </Field>
                <Field label="Humanidade máxima" htmlFor="cp-hummax">
                  <Input id="cp-hummax" type="number" numeric min={0} max={120} value={sh.humanityMax}
                    onChange={(e) => patch({ humanityMax: clamp(parseInt(e.target.value) || 0, 0, 120) })} />
                </Field>
                <Field label="Nome" htmlFor="cp-name">
                  <Input id="cp-name" value={sh.name} maxLength={80} onChange={(e) => patch({ name: e.target.value })} />
                </Field>
              </div>
              <div className="cpx-actions">
                <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) compressPortrait(f, (url) => patch({ portraitUrl: url })); }} />
                <Button size="sm" icon={<ImagePlus />} onClick={() => fileRef.current?.click()}>Trocar retrato</Button>
                {sh.portraitUrl && <Button size="sm" variant="danger" icon={<Trash2 />} onClick={() => patch({ portraitUrl: null })}>Tirar retrato</Button>}
              </div>
            </div>
          )}
        </Panel>

        <Panel title={role?.abilityName ?? "Habilidade de papel"} eyebrow={`Papel · ${role?.name ?? sh.role}`}>
          <div className="k-stack">
            <p className="k-text">{role?.abilityShort}</p>
            {sh.role === "netrunner" && <Note>Ações de NET por turno: <b>{netActionsForRank(sh.roleRank)}</b></Note>}

            <div className="k-row k-row--between">
              <span className="k-field__label">Grau</span>
              <Nudge label="Grau" value={<span className="k-num" style={{ fontSize: "1.5rem" }}>{sh.roleRank}</span>}
                onMinus={() => patch({ roleRank: clamp(sh.roleRank - 1, 1, 10) })} onPlus={() => patch({ roleRank: clamp(sh.roleRank + 1, 1, 10) })}
                minDisabled={sh.roleRank <= 1} plusDisabled={sh.roleRank >= 10} />
            </div>

            {sh.roleRank < 10 && (
              <div className="k-row">
                <span className="k-text">Próximo Grau: <b>{nextRankCost} IP</b> (você tem {sh.improvementPoints}).</span>
                <Button size="sm" icon={<TrendingUp />} disabled={sh.improvementPoints < nextRankCost}
                  onClick={() => patch({ roleRank: sh.roleRank + 1, improvementPoints: sh.improvementPoints - nextRankCost })}>
                  Subir com IP
                </Button>
              </div>
            )}

            <div className="k-row">
              <span className="k-text">Pontos de Melhoria</span>
              <Nudge label="IP em 10" value={sh.improvementPoints}
                onMinus={() => patch({ improvementPoints: Math.max(0, sh.improvementPoints - 10) })} onPlus={() => patch({ improvementPoints: sh.improvementPoints + 10 })} />
              <span className="k-small">anota de 10 em 10</span>
            </div>
          </div>
        </Panel>
      </div>

      <div className="k-stack" style={vars({ "--k-gap": "var(--sp-6)" })}>
        <Panel title="Dados" eyebrow="Rolagem livre" tone="glow">
          <p className="k-small" style={{ marginBottom: "var(--sp-3)" }}>Nos testes do jogo, um 10 natural soma outro d10 e um 1 natural subtrai.</p>
          <DicePanel theme={PLAY_THEME.cyberpunk} features={{ qty: true }} defaultSides={10} onRoll={onDice} />
        </Panel>
        <Panel title="Histórico">
          <RollHistory log={log} onClear={onClearLog} />
        </Panel>
      </div>
    </div>
  );
}
