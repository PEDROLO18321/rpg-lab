"use client";

import { useEffect, useId, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { ArrowRight, CalendarDays, Plus, ScrollText, Trash2 } from "lucide-react";
import { Badge, Button, ButtonLink, Dialog, Empty, Field, IconButton, Input, Monogram, Page, PageHead, Panel } from "@/components/kit";
import { DiceDrawer } from "@/components/mesa/DiceDrawer";
import { MasterDiceRoller } from "./MasterDiceRoller";
import { dndClients, type DndCampaignSummary } from "@/lib/dnd/dndCampaignClient";
import { useDndEdition } from "@/lib/dnd/edition";
import Carregando from "@/components/ui/Carregando";
import "./mesa.css";

export default function MestrePage() {
  const { status } = useSession();
  const router = useRouter();

  const edition = useDndEdition();
  const client = dndClients[edition.id];

  const [mesas, setMesas] = useState<DndCampaignSummary[]>(client.lastCampaigns);
  const [creating, setCreating] = useState(false);
  const [newName, setNewName] = useState("");
  const [toDelete, setToDelete] = useState<DndCampaignSummary | null>(null);
  const [busy, setBusy] = useState(false);
  const nameId = useId();

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login");
  }, [status, router]);

  useEffect(() => {
    if (status === "authenticated") client.listCampaigns().then(setMesas).catch(() => setMesas([]));
  }, [status, client]);

  async function handleCreate() {
    const name = newName.trim();
    if (!name || busy) return;
    setBusy(true);
    try {
      const id = await client.createCampaign(name);
      setNewName("");
      setCreating(false);
      router.push(`${edition.base}/mestre/campanha/${id}`);
    } finally {
      setBusy(false);
    }
  }

  async function handleDelete() {
    if (!toDelete || busy) return;
    setBusy(true);
    try {
      await client.deleteCampaign(toDelete.id);
      setMesas(await client.listCampaigns());
      setToDelete(null);
    } finally {
      setBusy(false);
    }
  }

  if (status === "loading") return <Page><Carregando texto="Procurando suas mesas…" /></Page>;

  return (
    <Page>
      <PageHead
        eyebrow={`${edition.name} · Mestre`}
        title="Suas mesas"
        lead="Cada mesa é uma campanha com tudo à mão: enredo, combate, bestiário, NPCs e as fichas dos jogadores."
        actions={mesas.length > 0 ? <Button variant="primary" size="lg" icon={<Plus />} onClick={() => { setNewName(""); setCreating(true); }}>Nova mesa</Button> : undefined}
      />

      {mesas.length === 0 ? (
        <Empty
          icon={<ScrollText />}
          title="Sua primeira mesa começa aqui"
          action={<Button variant="primary" icon={<Plus />} onClick={() => { setNewName(""); setCreating(true); }}>Criar mesa</Button>}
        >
          Dê um nome à campanha e você ganha um espaço de trabalho com todas as ferramentas do mestre.
        </Empty>
      ) : (
        <div className="k-grid k-stagger mz-mesas">
          {mesas.map((c, i) => (
            <Panel key={c.id} tone="glow" className="mz-mesa" style={{ "--i": i } as React.CSSProperties}>
              <div className="mz-mesa__top">
                <Monogram name={c.name} size={52} />
                <IconButton size="sm" label={`Excluir a mesa ${c.name}`} onClick={() => setToDelete(c)}><Trash2 /></IconButton>
              </div>
              <h2 className="k-h2 mz-mesa__name">{c.name}</h2>
              <div className="k-row">
                <Badge>{c.counts.npcs} {c.counts.npcs === 1 ? "NPC" : "NPCs"}</Badge>
                <Badge>{c.counts.combatants} em combate</Badge>
                <Badge>{c.counts.sessions} {c.counts.sessions === 1 ? "sessão" : "sessões"}</Badge>
              </div>
              <p className="k-small mz-mesa__when">
                <CalendarDays aria-hidden />
                {c.nextSessionAt
                  ? `Próxima sessão: ${new Date(c.nextSessionAt).toLocaleString("pt-BR", { weekday: "short", day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}`
                  : "Sem sessão marcada"}
              </p>
              <ButtonLink href={`${edition.base}/mestre/campanha/${c.id}`} variant="secondary" block iconEnd={<ArrowRight />}>Abrir mesa</ButtonLink>
            </Panel>
          ))}
        </div>
      )}

      <Dialog
        open={creating}
        onClose={() => setCreating(false)}
        title="Nova mesa"
        footer={<>
          <Button variant="ghost" onClick={() => setCreating(false)}>Cancelar</Button>
          <Button variant="primary" disabled={!newName.trim() || busy} onClick={handleCreate}>Criar mesa</Button>
        </>}
      >
        <form onSubmit={(e) => { e.preventDefault(); handleCreate(); }}>
          <Field label="Nome da campanha" htmlFor={nameId} hint="Dá para mudar os detalhes depois, dentro da mesa.">
            <Input id={nameId} autoFocus value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Ex.: A coroa do rei afogado" />
          </Field>
        </form>
      </Dialog>

      <Dialog
        open={!!toDelete}
        onClose={() => setToDelete(null)}
        title="Excluir esta mesa?"
        footer={<>
          <Button variant="ghost" onClick={() => setToDelete(null)}>Manter mesa</Button>
          <Button variant="danger" icon={<Trash2 />} disabled={busy} onClick={handleDelete}>Excluir de vez</Button>
        </>}
      >
        <p className="k-text">
          “{toDelete?.name}” será apagada com seus NPCs, combatentes, sessões, pistas e relógios. Isso não pode ser desfeito.
        </p>
      </Dialog>

      <DiceDrawer><MasterDiceRoller /></DiceDrawer>
    </Page>
  );
}
