"use client";

import { useRef, useState } from "react";
import { Activity, BookOpen, Check, Gauge, Save, Swords, TrendingUp, User } from "lucide-react";
import { ATTR_KEYS, ATTR_LABEL, SKILL_GRADE_ORDER, type AttrKey, type SkillGrade } from "@/lib/starwars/data";
import { SKILLS } from "@/lib/starwars/skills";
import { parseJsonField } from "@/lib/characterTransfer";
import { Button, Field, Input, Monogram, Note, Panel, Textarea, Workspace } from "@/components/kit";
import { GradeDot, type StarWarsSheetData } from "./sheetParts";

// ─── Além da Fronteira — perguntas de criação de personagem ───────────────────

const FRONTIER_INTRO =
  "Você vai participar da exploração do lado da Galáxia que ninguém jamais explorou, e que por muitos, colocada como uma forma irracional de se matar.";

const FRONTIER_QUESTIONS: { key: string; question: string }[] = [
  { key: "q_motivo", question: "O que o levou a seguir esse caminho?" },
  { key: "q_objetivo_vida", question: "Qual o maior objetivo da sua vida? Pelo que faria de tudo para conseguir ele?" },
  { key: "q_medo", question: "O que mais teme? O que faria para proteger quem ama ou para se proteger?" },
  { key: "q_alguem_importante", question: "Existe alguém importante em sua vida? Ou só você?" },
  { key: "q_valor_vida", question: "Sua vida é mais importante que qualquer outra vida?" },
  { key: "q_marco", question: "Qual foi o acontecimento que mais marcou sua história?" },
];

type Section = "identidade" | "atributos" | "recursos" | "progresso" | "pericias" | "historia";

interface Props {
  characterId: string;
  characterName: string;
  portraitUrl: string | null;
  sheet: StarWarsSheetData;
  background: Record<string, string>;
  onSaved: () => void;
}

// Campos numéricos são componentes de módulo (não declarados dentro do formulário),
// senão remontariam a cada tecla e o campo perderia o foco.
function NumField({ id, label, value, onChange, min, hint, readOnly }: {
  id: string; label: string; value: number; onChange: (v: number) => void; min?: number; hint?: string; readOnly?: boolean;
}) {
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <Input
        id={id}
        type="number"
        numeric
        value={value}
        min={min}
        readOnly={readOnly}
        onChange={(e) => onChange(min !== undefined ? Math.max(min, Number(e.target.value) || 0) : Number(e.target.value) || 0)}
      />
    </Field>
  );
}

function TextField({ id, label, value, onChange, area, hint }: {
  id: string; label: string; value: string; onChange: (v: string) => void; area?: boolean; hint?: string;
}) {
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      {area
        ? <Textarea id={id} rows={4} value={value} onChange={(e) => onChange(e.target.value)} />
        : <Input id={id} value={value} onChange={(e) => onChange(e.target.value)} />}
    </Field>
  );
}

export function EditView({ characterId, characterName, portraitUrl: initialPortrait, sheet, background: initialBackground, onSaved }: Props) {
  const [section, setSection] = useState<Section>("identidade");
  const [name, setName] = useState(characterName);
  const [portrait, setPortrait] = useState<string | null>(initialPortrait);
  const [attrs, setAttrs] = useState<Record<AttrKey, number>>({ agi: sheet.agi, int: sheet.int, forca: sheet.forca, vig: sheet.vig, pre: sheet.pre, sen: sheet.sen });
  const [vitals, setVitals] = useState({
    pvClassSum: sheet.pvClassSum, pvLevelGain: sheet.pvLevelGain,
    pvCurrent: sheet.pvCurrent, peMax: sheet.peMax, peCurrent: sheet.peCurrent, ppMax: sheet.ppMax, ppCurrent: sheet.ppCurrent,
  });
  const [progress, setProgress] = useState({ level: sheet.level, xp: sheet.xp });
  const [sabreForm, setSabreForm] = useState(sheet.sabreForm ?? "");
  const [skills, setSkills] = useState<Record<string, SkillGrade>>(() => parseJsonField(sheet.skills, {} as Record<string, SkillGrade>));
  const [background, setBackground] = useState<Record<string, string>>(() => ({
    organization: initialBackground.organization ?? "", history: initialBackground.history ?? "", objective: initialBackground.objective ?? "",
    ...Object.fromEntries(FRONTIER_QUESTIONS.map((q) => [q.key, initialBackground[q.key] ?? ""])),
    connections: initialBackground.connections ?? "",
  }));
  const [saving, setSaving] = useState(false);
  const [saved, setSavedLocal] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function setBg(key: string, v: string) { setBackground((b) => ({ ...b, [key]: v })); setSavedLocal(false); }
  function setAttr(k: AttrKey, v: number) { setAttrs((a) => ({ ...a, [k]: v })); setSavedLocal(false); }
  function setVital(k: keyof typeof vitals, v: number) { setVitals((s) => ({ ...s, [k]: v })); setSavedLocal(false); }
  function setProg(k: keyof typeof progress, v: number) { setProgress((s) => ({ ...s, [k]: v })); setSavedLocal(false); }
  function bumpSkillGrade(skillId: string) {
    const idx = SKILL_GRADE_ORDER.indexOf(skills[skillId] ?? "inexperiente");
    setSkills((s) => ({ ...s, [skillId]: SKILL_GRADE_ORDER[(idx + 1) % SKILL_GRADE_ORDER.length] }));
    setSavedLocal(false);
  }

  function onPickPhoto(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const max = 400;
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale), h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, w, h);
        setPortrait(canvas.toDataURL("image/jpeg", 0.85));
        setSavedLocal(false);
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch(`/api/starwars/characters/${characterId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name, portraitUrl: portrait,
          ...attrs,
          ...vitals,
          level: progress.level, xp: progress.xp,
          sabreForm: sabreForm.trim() || null,
          skills,
          background,
        }),
      });
      if (!res.ok) throw new Error("Não deu para salvar. Confira os campos e tente de novo.");
      setSavedLocal(true);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não deu para salvar. Tente de novo.");
    } finally {
      setSaving(false);
    }
  }

  const pvMax = vitals.pvClassSum + vitals.pvLevelGain;

  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-5)" } as React.CSSProperties}>
      <Note>
        Aqui você corrige a ficha na mão: o que for salvo substitui os valores atuais e nada é concedido automaticamente. Para ganhar nível de verdade, use Evoluir no topo da ficha.
      </Note>

      <Workspace<Section>
        label="Partes da ficha"
        value={section}
        onChange={setSection}
        items={[
          { id: "identidade", label: "Identidade", icon: <User /> },
          { id: "atributos", label: "Atributos", icon: <Gauge /> },
          { id: "recursos", label: "Vida, Energia e Poder", icon: <Activity /> },
          { id: "progresso", label: "Nível e sabre", icon: <TrendingUp /> },
          { id: "pericias", label: "Perícias", icon: <Swords /> },
          { id: "historia", label: "História", icon: <BookOpen /> },
        ]}
      >
        {section === "identidade" && (
          <Panel title="Identidade">
            <div className="k-row" style={{ alignItems: "flex-start", gap: "var(--sp-6)" }}>
              <div className="k-stack" style={{ alignItems: "center" }}>
                <div className="sws-portrait">
                  {portrait ? <Monogram name={name} src={portrait} size={112} /> : <span className="k-small">Sem retrato</span>}
                </div>
                <input ref={fileRef} type="file" accept="image/*" onChange={onPickPhoto} hidden aria-label="Escolher retrato" />
                <div className="k-row">
                  <Button size="sm" onClick={() => fileRef.current?.click()}>{portrait ? "Trocar retrato" : "Enviar retrato"}</Button>
                  {portrait && <Button size="sm" variant="ghost" onClick={() => { setPortrait(null); setSavedLocal(false); }}>Remover</Button>}
                </div>
              </div>
              <div style={{ flex: "1 1 240px", minWidth: 0 }}>
                <TextField id="sw-ed-name" label="Nome" value={name} onChange={(v) => { setName(v); setSavedLocal(false); }} />
              </div>
            </div>
          </Panel>
        )}

        {section === "atributos" && (
          <Panel title="Atributos" eyebrow="Valor final, já com os ajustes da espécie">
            <div className="sws-fields">
              {ATTR_KEYS.map((k) => (
                <NumField key={k} id={`sw-ed-${k}`} label={ATTR_LABEL[k]} value={attrs[k]} onChange={(v) => setAttr(k, v)} />
              ))}
            </div>
          </Panel>
        )}

        {section === "recursos" && (
          <Panel title="Vida, Energia e Poder">
            <div className="k-stack" style={{ "--k-gap": "var(--sp-5)" } as React.CSSProperties}>
              <div className="k-stack">
                <span className="k-eyebrow">Como a Vida máxima se forma</span>
                <div className="sws-fields">
                  <NumField id="sw-ed-pvclass" label="Soma das classes" value={vitals.pvClassSum} onChange={(v) => setVital("pvClassSum", v)} min={0} />
                  <NumField id="sw-ed-pvlevel" label="Ganho por nível" value={vitals.pvLevelGain} onChange={(v) => setVital("pvLevelGain", v)} min={0} />
                </div>
                <div className="sws-note-box">
                  <span className="k-small">Vida máxima resultante</span>
                  <b>{vitals.pvClassSum} + {vitals.pvLevelGain} = {pvMax}</b>
                </div>
              </div>
              <div className="sws-fields">
                <NumField id="sw-ed-pvmax" label="Vida máxima" value={pvMax} onChange={() => {}} readOnly hint="Calculada" />
                <NumField id="sw-ed-pvcur" label="Vida atual" value={vitals.pvCurrent} onChange={(v) => setVital("pvCurrent", v)} min={0} />
                <NumField id="sw-ed-pemax" label="Energia máxima" value={vitals.peMax} onChange={(v) => setVital("peMax", v)} min={0} />
                <NumField id="sw-ed-pecur" label="Energia atual" value={vitals.peCurrent} onChange={(v) => setVital("peCurrent", v)} min={0} />
                <NumField id="sw-ed-ppmax" label="Poder máximo" value={vitals.ppMax} onChange={(v) => setVital("ppMax", v)} min={0} />
                <NumField id="sw-ed-ppcur" label="Poder atual" value={vitals.ppCurrent} onChange={(v) => setVital("ppCurrent", v)} min={0} />
              </div>
            </div>
          </Panel>
        )}

        {section === "progresso" && (
          <Panel title="Nível e sabre">
            <div className="k-stack">
              <div className="sws-fields">
                <NumField id="sw-ed-level" label="Nível" value={progress.level} onChange={(v) => setProg("level", v)} min={1} hint="Só correção" />
                <NumField id="sw-ed-xp" label="XP" value={progress.xp} onChange={(v) => setProg("xp", v)} min={0} />
              </div>
              <p className="k-small">Mudar o nível aqui não reparte pontos de classe nem soma Vida, Energia ou Poder. Para isso, use Evoluir.</p>
              <TextField id="sw-ed-sabre" label="Forma de sabre" hint="Se o personagem tiver uma forma de especialização" value={sabreForm} onChange={(v) => { setSabreForm(v); setSavedLocal(false); }} />
            </div>
          </Panel>
        )}

        {section === "pericias" && (
          <Panel title="Perícias" eyebrow="Toque na letra para avançar o grau; depois do último, volta ao início">
            <div className="sws-skills" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 230px), 1fr))" }}>
              {SKILLS.map((s) => {
                const grade = skills[s.id] ?? "inexperiente";
                return (
                  <div key={s.id} className="sws-skill" data-trained={grade !== "inexperiente"}>
                    <GradeDot grade={grade} onClick={() => bumpSkillGrade(s.id)} />
                    <span className="sws-skill__name">{s.name}</span>
                  </div>
                );
              })}
            </div>
          </Panel>
        )}

        {section === "historia" && (
          <div className="k-stack">
            <Panel title="Quem é">
              <div className="k-stack">
                <TextField id="sw-ed-org" label="Organização" value={background.organization} onChange={(v) => setBg("organization", v)} />
                <TextField id="sw-ed-his" label="História" value={background.history} onChange={(v) => setBg("history", v)} area />
                <TextField id="sw-ed-obj" label="Objetivo" value={background.objective} onChange={(v) => setBg("objective", v)} area />
              </div>
            </Panel>
            <Panel title="Além da Fronteira">
              <div className="k-stack">
                <p className="k-small"><em>{FRONTIER_INTRO}</em></p>
                {FRONTIER_QUESTIONS.map((q) => (
                  <TextField key={q.key} id={`sw-ed-${q.key}`} label={q.question} value={background[q.key] ?? ""} onChange={(v) => setBg(q.key, v)} area />
                ))}
              </div>
            </Panel>
            <Panel title="Conexões">
              <TextField id="sw-ed-con" label="Aliados, mentores, rivais, família, dívidas: quem marca a jornada" value={background.connections ?? ""} onChange={(v) => setBg("connections", v)} area />
            </Panel>
          </div>
        )}
      </Workspace>

      <div className="k-dock">
        <div className="k-row">
          <Button variant="primary" icon={<Save />} onClick={save} disabled={saving}>{saving ? "Salvando…" : "Salvar alterações"}</Button>
          {saved && <span className="sws-status" data-ok="true" role="status"><Check size={14} aria-hidden /> Salvo</span>}
        </div>
        {error && <span className="k-field__error" role="alert">{error}</span>}
      </div>
    </div>
  );
}
