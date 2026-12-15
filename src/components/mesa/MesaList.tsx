"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarClock, DoorOpen, Plus, ScrollText, Trash2 } from "lucide-react";
import { Badge, Button, ButtonLink, Dialog, Empty, Field, Input, Note, PageHead, Panel, Select, Skeleton, Monogram } from "@/components/kit";
import type { CampaignCounts } from "@/lib/campaign/client";
import "./mesa.css";

interface Summary { id: string; name: string; nextSessionAt: string | null; counts: CampaignCounts }

export interface MesaListProps<S extends Summary> {
  eyebrow: string;
  title: string;
  lead: string;
  namePlaceholder: string;
  /** Escolha extra da criação (era no Cthulhu, círculo na Ordem). */
  choice: { label: string; initial: string; options: { value: string; label: string }[] };
  tagOf: (c: S) => string;
  hrefOf: (id: string) => string;
  emptyHint: string;
  list: () => Promise<S[]>;
  last: () => S[];
  create: (name: string, choice: string) => Promise<string>;
  remove: (id: string) => Promise<void>;
}

const when = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

/** Lista de Mesas de um sistema: criar, abrir e excluir. */
export function MesaList<S extends Summary>(p: MesaListProps<S>) {
  const router = useRouter();
  const [mesas, setMesas] = useState<S[]>(p.last);
  const [loaded, setLoaded] = useState(p.last().length > 0);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [choice, setChoice] = useState(p.choice.initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [doomed, setDoomed] = useState<S | null>(null);

  useEffect(() => {
    p.list().then(setMesas).catch(() => setMesas([])).finally(() => setLoaded(true));
    // `p` é recriado a cada render; as funções vêm de módulo e não mudam.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function openCreate() { setName(""); setChoice(p.choice.initial); setError(null); setCreating(true); }

  async function create() {
    const clean = name.trim();
    if (!clean || busy) return;
    setBusy(true); setError(null);
    try {
      const id = await p.create(clean, choice);
      setCreating(false);
      router.push(p.hrefOf(id));
    } catch {
      setError(`Não deu para criar a mesa. Confira a conexão e tente de novo.`);
    } finally { setBusy(false); }
  }

  async function confirmDelete() {
    if (!doomed || busy) return;
    setBusy(true);
    try {
      await p.remove(doomed.id);
      setMesas(await p.list());
      setDoomed(null);
    } catch {
      setError(`Não deu para excluir. Tente de novo em instantes.`);
    } finally { setBusy(false); }
  }

  return (
    <div className="k-page">
      <PageHead
        eyebrow={p.eyebrow}
        title={p.title}
        lead={p.lead}
        actions={<Button variant="primary" size="lg" icon={<Plus />} onClick={openCreate}>Criar mesa</Button>}
      />

      {!loaded ? (
        <div className="k-grid" style={{ "--k-min": "300px" } as React.CSSProperties} aria-busy="true">
          <Skeleton h={210} /><Skeleton h={210} />
        </div>
      ) : mesas.length === 0 ? (
        <Panel tone="ring">
          <Empty
            icon={<ScrollText />}
            title="Sua primeira mesa começa aqui"
            action={<Button variant="primary" icon={<Plus />} onClick={openCreate}>Criar mesa</Button>}
          >
            {p.emptyHint}
          </Empty>
        </Panel>
      ) : (
        <div className="k-grid k-stagger" style={{ "--k-min": "310px" } as React.CSSProperties}>
          {mesas.map((c, i) => (
            <article key={c.id} className="mesa-card" style={{ "--i": i } as React.CSSProperties}>
              <div className="mesa-card__top">
                <Monogram name={c.name} size={44} />
                <div className="mesa-card__name">
                  <h2 className="k-h3">{c.name}</h2>
                  <span><Badge tone="accent">{p.tagOf(c)}</Badge></span>
                </div>
              </div>
              <div className="mesa-card__nums">
                <div><b>{c.counts.npcs}</b><span>NPCs</span></div>
                <div><b>{c.counts.combatants}</b><span>na iniciativa</span></div>
                <div><b>{c.counts.sessions}</b><span>sessões</span></div>
              </div>
              <p className="k-small k-row" style={{ gap: 6 }}>
                <CalendarClock size={14} aria-hidden />
                {c.nextSessionAt ? `Próxima sessão: ${when(c.nextSessionAt)}` : "Sem sessão marcada"}
              </p>
              <div className="mesa-card__foot">
                <ButtonLink href={p.hrefOf(c.id)} variant="primary" icon={<DoorOpen />}>Entrar na mesa</ButtonLink>
                <button type="button" className="k-iconbtn" aria-label={`Excluir ${c.name}`} title="Excluir mesa" onClick={() => { setError(null); setDoomed(c); }}>
                  <Trash2 />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog
        open={creating}
        onClose={() => setCreating(false)}
        title="Nova mesa"
        footer={<>
          <Button variant="ghost" onClick={() => setCreating(false)}>Agora não</Button>
          <Button variant="primary" onClick={create} disabled={!name.trim() || busy}>{busy ? "Criando…" : "Criar e entrar"}</Button>
        </>}
      >
        <div className="k-stack">
          <Field label="Nome" htmlFor="mesa-nome">
            <Input id="mesa-nome" autoFocus value={name} maxLength={80} placeholder={p.namePlaceholder}
              onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") create(); }} />
          </Field>
          <Field label={p.choice.label} htmlFor="mesa-escolha">
            <Select id="mesa-escolha" value={choice} onChange={(e) => setChoice(e.target.value)}>
              {p.choice.options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </Select>
          </Field>
          {error && <Note tone="bad">{error}</Note>}
        </div>
      </Dialog>

      <Dialog
        open={doomed !== null}
        onClose={() => setDoomed(null)}
        title="Excluir esta mesa?"
        footer={<>
          <Button variant="ghost" onClick={() => setDoomed(null)}>Manter</Button>
          <Button variant="danger" icon={<Trash2 />} onClick={confirmDelete} disabled={busy}>{busy ? "Excluindo…" : "Excluir de vez"}</Button>
        </>}
      >
        <div className="mesa-confirm">
          <p className="k-text">
            <strong>{doomed?.name}</strong> e tudo que está dentro dela (NPCs, iniciativa, pistas, sessões, notas) serão apagados.
            Isso não pode ser desfeito.
          </p>
          {error && <Note tone="bad">{error}</Note>}
        </div>
      </Dialog>
    </div>
  );
}
