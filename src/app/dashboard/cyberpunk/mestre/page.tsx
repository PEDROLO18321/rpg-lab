"use client";

import { useEffect, useId, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { CalendarClock, DoorOpen, Plus, Trash2 } from "lucide-react";
import { Badge, Button, ButtonLink, Dialog, Empty, Field, IconButton, Input, Monogram, Note, Page, PageHead, Panel, Skeleton } from "@/components/kit";
import {
  listCampaigns, lastCampaigns, createCampaign, deleteCampaign,
  type CyberpunkCampaignSummary,
} from "@/lib/cyberpunk/cyberpunkCampaignClient";
import "./mesa.css";

const BASE = "/dashboard/cyberpunk/mestre/campanha";

function nextLabel(iso: string | null) {
  if (!iso) return null;
  return new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

export default function CyberpunkMesasPage() {
  const { status } = useSession();
  const router = useRouter();
  const nameId = useId();

  const [mesas, setMesas] = useState<CyberpunkCampaignSummary[]>(lastCampaigns);
  const [loaded, setLoaded] = useState(lastCampaigns.length > 0);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<CyberpunkCampaignSummary | null>(null);

  useEffect(() => { if (status === "unauthenticated") router.push("/login"); }, [status, router]);
  useEffect(() => {
    if (status !== "authenticated") return;
    listCampaigns().then(setMesas).catch(() => setMesas([])).finally(() => setLoaded(true));
  }, [status]);

  async function handleCreate() {
    const name = newName.trim();
    if (!name || busy) return;
    setBusy(true);
    setError(null);
    try {
      const id = await createCampaign(name);
      setNewName("");
      setCreating(false);
      router.push(`${BASE}/${id}`);
    } catch {
      setError("Não deu para criar a mesa. Confira sua conexão e tente de novo.");
    } finally { setBusy(false); }
  }

  async function handleDelete() {
    if (!toDelete) return;
    setBusy(true);
    try {
      await deleteCampaign(toDelete.id);
      setMesas(await listCampaigns());
      setToDelete(null);
    } finally { setBusy(false); }
  }

  return (
    <Page>
      <PageHead
        eyebrow="Mesas · Cyberpunk RED"
        title="Suas mesas"
        lead="Cada mesa guarda a história, as ameaças e o combate de um grupo. Abra uma para mestrar ou comece uma nova."
        actions={<Button variant="primary" icon={<Plus />} onClick={() => { setError(null); setCreating(true); }}>Criar mesa</Button>}
      />

      {!loaded ? (
        <div className="k-grid" style={{ "--k-min": "280px" } as React.CSSProperties}>
          <Skeleton h={190} /><Skeleton h={190} />
        </div>
      ) : mesas.length === 0 ? (
        <Panel tone="ring">
          <Empty
            icon={<DoorOpen />}
            title="Nenhuma mesa aberta"
            action={<Button variant="primary" icon={<Plus />} onClick={() => setCreating(true)}>Criar a primeira mesa</Button>}
          >
            Dê um nome à sua primeira mesa e você ganha iniciativa, bestiário, relógios, pistas e um diário de sessões, tudo no mesmo lugar.
          </Empty>
        </Panel>
      ) : (
        <div className="k-grid k-stagger" style={{ "--k-min": "280px" } as React.CSSProperties}>
          {mesas.map((m, i) => {
            const when = nextLabel(m.nextSessionAt);
            return (
              <Panel key={m.id} as="article" tone="glow" className="cpm-card" style={{ "--i": i } as React.CSSProperties}>
                <div className="cpm-card__top">
                  <Monogram name={m.name} size={44} />
                  <h2 className="cpm-card__name">{m.name}</h2>
                </div>
                <div className="cpm-card__meta">
                  <div><b>{m.counts.npcs}</b><span>NPCs</span></div>
                  <div><b>{m.counts.combatants}</b><span>Em cena</span></div>
                  <div><b>{m.counts.sessions}</b><span>Sessões</span></div>
                </div>
                {when && <Badge tone="gold" icon={<CalendarClock />}>Próxima sessão: {when}</Badge>}
                <div className="cpm-card__foot">
                  <ButtonLink href={`${BASE}/${m.id}`} variant="primary">Abrir mesa</ButtonLink>
                  <IconButton label={`Excluir a mesa ${m.name}`} onClick={() => setToDelete(m)}><Trash2 /></IconButton>
                </div>
              </Panel>
            );
          })}
        </div>
      )}

      <Dialog
        open={creating} onClose={() => setCreating(false)} title="Criar mesa"
        footer={<><Button variant="ghost" onClick={() => setCreating(false)}>Cancelar</Button><Button variant="primary" disabled={busy || !newName.trim()} onClick={handleCreate}>Criar mesa</Button></>}
      >
        <div className="k-stack">
          <Field label="Nome da mesa" htmlFor={nameId} hint="É o nome que aparece na lista de mesas.">
            <Input id={nameId} value={newName} maxLength={80} autoFocus placeholder="Ex: Neon sobre o Distrito Norte" onChange={(e) => setNewName(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") handleCreate(); }} />
          </Field>
          {error && <Note tone="bad">{error}</Note>}
        </div>
      </Dialog>

      <Dialog
        open={!!toDelete} onClose={() => setToDelete(null)} title="Excluir esta mesa?"
        footer={<><Button variant="ghost" onClick={() => setToDelete(null)}>Manter mesa</Button><Button variant="danger" disabled={busy} onClick={handleDelete}>Excluir para sempre</Button></>}
      >
        <p className="k-text">
          Tudo de <strong>{toDelete?.name}</strong> some junto: NPCs, iniciativa, pistas, relógios, itens e o diário de sessões. Não há como desfazer.
        </p>
      </Dialog>
    </Page>
  );
}
