"use client";

// Tela que o mestre vê ao abrir o link: de quem é a ficha, de qual sistema, e
// em qual campanha dele ela entra. Só aparecem campanhas do mesmo sistema — e o
// servidor recusa de novo se alguém tentar outra.
import { useEffect, useState } from "react";
import type { CSSProperties, ReactNode } from "react";
import { ButtonLink, Button, Note, Page, Panel, Pick, Monogram, Badge } from "@/components/kit";
import { systemVars } from "@/components/ui/systemTheme";
import type { PlaySystem } from "@/components/play/theme";
import { useRouter } from "next/navigation";
import { CAMPAIGN_PATH } from "@/lib/party/paths";

interface Target {
  character: { id: string; name: string; portraitUrl: string | null; ownerName: string };
  system: string;
  systemLabel: string;
  canEdit: boolean;
  campaigns: { id: string; name: string; linked: boolean }[];
}

/** Onde fica o painel do mestre de cada sistema. */
const MASTER_HOME: Record<string, string> = {
  dnd: "/dashboard/dnd/mestre",
  dnd5: "/dashboard/dnd5/mestre",
  tormenta: "/dashboard/tormenta/mestre",
  cthulhu: "/dashboard/cthulhu/mestre",
  ordem: "/dashboard/ordem/mestre",
  starwars: "/dashboard/starwars/mestre",
  cyberpunk: "/dashboard/cyberpunk/mestre",
};

export function LinkSheetClient({ token }: { token: string }) {
  const router = useRouter();
  const [target, setTarget] = useState<Target | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [chosen, setChosen] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    fetch(`/api/share/${token}`)
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!alive) return;
        if (!res.ok) setLoadError(data.error ?? "Esse link não é válido.");
        else setTarget(data);
      })
      .catch(() => { if (alive) setLoadError("Não conseguimos abrir o link. Confira a conexão e recarregue a página."); });
    return () => { alive = false; };
  }, [token]);

  async function link() {
    if (!chosen || !target) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/share/${token}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ campaignId: chosen }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error ?? "Não conseguimos ligar a ficha à mesa. Tente de novo.");
        return;
      }
      router.push(`${CAMPAIGN_PATH[target.system]}/${chosen}`);
    } finally {
      setBusy(false);
    }
  }

  const shell = (children: ReactNode, system?: string) => (
    <main id="conteudo" style={system ? systemVars(system as PlaySystem) : undefined}>
      <Page width="narrow">
        <Panel tone="ring" className="k-stack" style={{ "--k-gap": "var(--sp-4)" } as CSSProperties}>{children}</Panel>
      </Page>
    </main>
  );

  if (loadError) {
    return shell(
      <>
        <h1 className="k-h1">Link indisponível</h1>
        <Note tone="bad">{loadError}</Note>
        <div><ButtonLink href="/dashboard" variant="secondary">Ir para o Salão</ButtonLink></div>
      </>,
    );
  }

  if (!target) {
    return shell(<p className="k-text" role="status">Abrindo o link…</p>);
  }

  return shell(
    <>
      <div className="k-row">
        <Monogram name={target.character.name} src={target.character.portraitUrl} size={64} />
        <div className="k-stack" style={{ "--k-gap": "4px" } as CSSProperties}>
          <Badge tone="accent">{target.systemLabel}</Badge>
          <h1 className="k-h1">{target.character.name}</h1>
        </div>
      </div>
      <p className="k-text">
        Ficha de {target.character.ownerName}. Escolha a mesa que vai acompanhá-la.{" "}
        {target.canEdit
          ? <>Você entra como <strong>editor</strong>: pode ver e alterar a ficha.</>
          : <>Você entra como <strong>visualizador</strong>: pode ver a ficha, sem alterar nada.</>}
      </p>

      {target.campaigns.length === 0 ? (
        <>
          <Note>
            Você ainda não tem nenhuma mesa de <strong>{target.systemLabel}</strong>. Crie uma na área do mestre e volte a abrir este link.
          </Note>
          <div><ButtonLink href={MASTER_HOME[target.system]} variant="primary">Abrir as mesas do mestre</ButtonLink></div>
        </>
      ) : (
        <>
          <fieldset className="k-stack" style={{ border: 0 }}>
            <legend className="k-eyebrow" style={{ marginBottom: 12 }}>Suas mesas de {target.systemLabel}</legend>
            <div className="k-grid" style={{ "--k-min": "220px" } as CSSProperties}>
              {target.campaigns.map((c) => (
                <Pick key={c.id} selected={chosen === c.id} onClick={() => setChosen(c.id)}>
                  <span className="k-h3">{c.name}</span>
                  {c.linked && <span className="k-small">já recebeu esta ficha</span>}
                </Pick>
              ))}
            </div>
          </fieldset>

          {error && <Note tone="bad">{error}</Note>}

          <Button variant="brand" size="lg" block onClick={link} disabled={!chosen || busy}>
            {busy ? "Ligando à mesa…" : "Levar a ficha para esta mesa"}
          </Button>
        </>
      )}
    </>,
    target.system,
  );
}
