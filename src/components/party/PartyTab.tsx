"use client";

// Aba de personagens da Mesa, igual nos seis sistemas: o servidor entrega cada
// ficha reduzida à forma comum (vitais, atributos, estatísticas, perícias).
// O resumo é só leitura; quem recebeu a ficha como editor abre a ficha inteira
// pelo botão "Abrir ficha".
import { useState } from "react";
import Link from "next/link";
import { ChevronDown, Link2, Pencil, UserMinus } from "lucide-react";
import { Badge, Button, Empty, Meter, Monogram, Note, Panel, Skeleton } from "@/components/kit";
import { AddToInitiative } from "./AddToInitiative";
import type { InitiativeApi } from "./initiative";
import { useParty, type PartySheet } from "./useParty";
import { PersonButton } from "@/components/friends/PersonButton";
import "./party.css";

interface Props {
  system: string;
  campaignId: string;
  /** Cor do sistema, repassada à pílula de iniciativa. */
  accentColor: string;
  /** Campanha aberta na página: é por ela que a ficha entra na iniciativa. */
  api: InitiativeApi;
}

function SheetCard({
  sheet, system, accent, api, onUnlink, busy,
}: {
  sheet: PartySheet;
  system: string;
  accent: string;
  api: InitiativeApi;
  onUnlink: (id: string, name: string) => void;
  busy: boolean;
}) {
  const [open, setOpen] = useState(false);
  const detailId = `party-detail-${sheet.id}`;

  return (
    <Panel as="article" className="pt-card">
      <div className="pt-card__head">
        <Monogram name={sheet.name} src={sheet.portraitUrl} size={52} />
        <div className="pt-card__who">
          <h3 className="pt-card__name">{sheet.name}</h3>
          <p className="k-text">{sheet.subtitle}</p>
          <p className="k-small">Jogado por <PersonButton id={sheet.ownerId} name={sheet.ownerName} /> · seu acesso: {sheet.canEdit ? "editor" : "só leitura"}</p>
        </div>
        <div className="pt-card__acts">
          {sheet.canEdit && (
            <Link className="k-btn k-btn--secondary k-btn--sm" href={`/dashboard/${system}/${sheet.id}`} aria-label={`Abrir a ficha de ${sheet.name} para editar`}>
              <Pencil />Abrir ficha
            </Link>
          )}
          <Button size="sm" aria-expanded={open} aria-controls={detailId} iconEnd={<ChevronDown style={{ transform: open ? "rotate(180deg)" : undefined }} />} onClick={() => setOpen((v) => !v)}>
            {open ? "Recolher" : "Detalhes"}
          </Button>
          <Button size="sm" variant="danger" icon={<UserMinus />} disabled={busy} aria-label={`Tirar ${sheet.name} desta campanha`} onClick={() => onUnlink(sheet.id, sheet.name)}>
            Tirar
          </Button>
          <AddToInitiative api={api} system={system} accent={accent} sheet={sheet} />
        </div>
      </div>

      {sheet.vitals.length > 0 && (
        <div className="pt-vitals">
          {sheet.vitals.map((v) => (
            <Meter key={v.label} label={v.label} value={v.current} max={v.max} tone="auto" display={`${v.current}/${v.max}${v.temp > 0 ? ` (+${v.temp})` : ""}`} />
          ))}
        </div>
      )}

      {sheet.conditions.length > 0 && (
        <div className="pt-conds">{sheet.conditions.map((c) => <Badge key={c} tone="bad">{c}</Badge>)}</div>
      )}

      <div id={detailId} className="pt-detail" hidden={!open}>
        <section>
          <h4 className="k-eyebrow">Atributos</h4>
          <div className="pt-attrs">
            {sheet.attrs.map((a) => (
              <div key={a.label} className="pt-attr">
                <span>{a.label}</span>
                <b>{a.value}</b>
                {a.detail && <small>{a.detail}</small>}
              </div>
            ))}
          </div>
        </section>

        {sheet.stats.length > 0 && (
          <section>
            <h4 className="k-eyebrow">Números da ficha</h4>
            <dl className="pt-stats">
              {sheet.stats.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.value}</dd></div>)}
            </dl>
          </section>
        )}

        {sheet.skills.length > 0 && (
          <section>
            <h4 className="k-eyebrow">Perícias ({sheet.skills.length})</h4>
            <ul className="pt-tags">
              {sheet.skills.map((s) => <li key={s.name}><Badge tone="accent">{s.name}{s.detail && ` ${s.detail}`}</Badge></li>)}
            </ul>
          </section>
        )}

        {(sheet.lists ?? []).map((l) => (
          <section key={l.title}>
            <h4 className="k-eyebrow">{l.title} ({l.items.length})</h4>
            <ul className="pt-lines">
              {l.items.map((it, i) => (
                <li key={`${it.name}-${i}`}>{it.name}{it.detail && <span>{it.detail}</span>}</li>
              ))}
            </ul>
          </section>
        ))}

        {sheet.notes && (
          <section>
            <h4 className="k-eyebrow">Anotações do jogador</h4>
            <p className="pt-notes">{sheet.notes}</p>
          </section>
        )}
      </div>
    </Panel>
  );
}

export function PartyTab({ system, campaignId, accentColor, api }: Props) {
  const { party, setParty, error, setError, base } = useParty(system, campaignId);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function unlink(id: string, name: string) {
    if (!confirm(`Tirar ${name} desta campanha?\n\nA ficha continua com o jogador, nada é apagado.`)) return;
    setBusyId(id);
    try {
      const res = await fetch(`${base}/${id}`, { method: "DELETE" });
      if (!res.ok) { setError("Não deu para tirar a ficha da campanha. Tente de novo."); return; }
      setParty((prev) => (prev ?? []).filter((p) => p.id !== id));
    } finally {
      setBusyId(null);
    }
  }

  if (error) return <Note tone="bad">{error}</Note>;
  if (!party) return <div className="k-stack"><Skeleton h={120} /><Skeleton h={120} /></div>;

  if (party.length === 0) {
    return (
      <Panel>
        <Empty icon={<Link2 />} title="Nenhum personagem na mesa ainda">
          Peça a cada jogador que abra a própria ficha, toque em Campanha e envie o link gerado. Ao abrir o link, você escolhe esta campanha e o personagem aparece aqui.
        </Empty>
      </Panel>
    );
  }

  return (
    <div className="k-stack">
      <p className="k-small" aria-live="polite">
        {party.length === 1 ? "1 personagem na mesa" : `${party.length} personagens na mesa`}
      </p>
      {party.map((sheet) => (
        <SheetCard
          key={sheet.id}
          sheet={sheet}
          system={system}
          accent={accentColor}
          api={api}
          onUnlink={unlink}
          busy={busyId === sheet.id}
        />
      ))}
    </div>
  );
}
