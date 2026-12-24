"use client";

import { useEffect, useId, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Plus, ScrollText } from "lucide-react";
import { Button, Dialog, Empty, Field, Input, Note, Page, PageHead, Skeleton } from "@/components/kit";
import {
  listCampaigns, lastCampaigns, createCampaign, deleteCampaign,
  type CyberpunkCampaignSummary,
} from "@/lib/cyberpunk/cyberpunkCampaignClient";
import { DiceDrawer } from "@/components/mesa/DiceDrawer";
import { MesaCard } from "@/components/mesa/MesaCard";
import { CyberpunkMasterDiceRoller } from "./CyberpunkMasterDiceRoller";
import "./mesa.css";

const BASE = "/dashboard/cyberpunk/mestre/campanha";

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
        eyebrow="Cyberpunk RED · Mestre"
        title="Suas mesas"
        lead="Cada mesa guarda a história, as ameaças e o combate de um grupo. Abra uma para mestrar ou comece uma nova."
        actions={!loaded || mesas.length > 0 ? <Button variant="primary" size="lg" icon={<Plus />} onClick={() => { setError(null); setCreating(true); }}>Nova mesa</Button> : undefined}
      />

      {!loaded ? (
        <div className="k-grid" style={{ "--k-min": "300px" } as React.CSSProperties}>
          <Skeleton h={250} /><Skeleton h={250} />
        </div>
      ) : mesas.length === 0 ? (
        <Empty
          icon={<ScrollText />}
          title="Sua primeira mesa começa aqui"
          action={<Button variant="primary" icon={<Plus />} onClick={() => setCreating(true)}>Criar mesa</Button>}
        >
          Dê um nome à sua primeira mesa e você ganha iniciativa, bestiário, relógios, pistas e um diário de sessões, tudo no mesmo lugar.
        </Empty>
      ) : (
        <div className="k-grid k-stagger" style={{ "--k-min": "300px" } as React.CSSProperties}>
          {mesas.map((m, i) => <MesaCard key={m.id} mesa={m} href={`${BASE}/${m.id}`} index={i} onDelete={() => setToDelete(m)} />)}
        </div>
      )}

      <Dialog
        open={creating} onClose={() => setCreating(false)} title="Nova mesa"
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

      <DiceDrawer><CyberpunkMasterDiceRoller /></DiceDrawer>
    </Page>
  );
}
