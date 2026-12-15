"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CircleCheck, CircleAlert, Download, FileJson } from "lucide-react";
import { Badge, Button, Monogram, Note, Page, PageHead, Panel } from "@/components/kit";
import type { PlaySystem } from "@/components/play/theme";
import { systemVars } from "@/components/ui/systemTheme";
import { SYSTEM_ART } from "@/components/ui/systemArt";
import "./dash.css";

interface Props {
  system: PlaySystem;
  systemLabel: string;
  expectedFormat: string;
  importUrl: string;
  redirectBase: string; // e.g. "/dashboard/dnd"
  onBack: () => void;
}

const HOW = [
  { title: "Exporte na ficha de origem", text: "No menu de ações da ficha, escolha “Exportar ficha (JSON)”." },
  { title: "Solte o arquivo aqui", text: "Arraste o .json para a área ao lado ou clique nela para procurar." },
  { title: "Confira o nome e importe", text: "O personagem só entra na sua conta depois que você confirmar." },
];

export function ImportJsonForm({ system, systemLabel, expectedFormat, importUrl, redirectBase, onBack }: Props) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [payload, setPayload] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  async function handleFile(file: File) {
    setError(null);
    setPayload(null);
    setFileName(file.name);
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      if (json?.format !== expectedFormat) {
        setError(`Este arquivo não é uma ficha de ${systemLabel} exportada por este site. Exporte de novo pela ficha original.`);
        return;
      }
      if (!json.character?.name || typeof json.character.name !== "string") {
        setError("O arquivo está incompleto: falta o nome do personagem. Exporte a ficha de novo.");
        return;
      }
      setPayload(json);
    } catch {
      setError("Não consegui ler este arquivo como JSON. Escolha o .json exportado pela ficha.");
    }
  }

  async function handleImport() {
    if (!payload) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(importUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ payload }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Não foi possível importar. Tente de novo em instantes.");
      router.push(`${redirectBase}/${json.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Não foi possível importar. Tente de novo em instantes.");
      setLoading(false);
    }
  }

  const state = error ? "error" : payload ? "ready" : "idle";
  const charName = (payload?.character as { name?: string } | undefined)?.name;
  const StateIcon = payload ? CircleCheck : error ? CircleAlert : FileJson;

  return (
    <div className="ds-entry" style={systemVars(system)}>
      <div className="ds-entry__art" aria-hidden>
        <Image src={SYSTEM_ART[system]} alt="" fill priority sizes="100vw" />
      </div>
      <Page>
        <PageHead
          eyebrow={`${systemLabel} · Importar`}
          title={<>Trazer uma ficha <span className="k-hl">de fora</span></>}
          lead="Use um arquivo exportado por este site. Ele é conferido antes de virar um personagem novo na sua conta."
          actions={<Button variant="ghost" icon={<ArrowLeft />} onClick={onBack} disabled={loading}>Voltar</Button>}
        />

        <div className="k-split ds-aside-360">
          <Panel tone="glow" eyebrow="Arquivo" title="Ficha em JSON">
            <div className="k-stack">
              <label
                className="ds-drop"
                data-state={state}
                data-drag={dragging || undefined}
                aria-disabled={loading || undefined}
                onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragging(false);
                  const f = e.dataTransfer.files?.[0];
                  if (f && !loading) handleFile(f);
                }}
              >
                <span className="ds-drop__icon"><StateIcon aria-hidden /></span>
                <strong>{fileName ?? "Solte o arquivo .json aqui ou clique para escolher"}</strong>
                <span className="k-small">
                  {payload ? "Arquivo válido. Falta só confirmar." : error ? "Escolha outro arquivo." : fileName ? "Lendo o arquivo…" : "Só vale ficha exportada por este site."}
                </span>
                <input
                  ref={fileRef}
                  className="sr-only"
                  type="file"
                  accept="application/json,.json"
                  aria-label="Arquivo JSON da ficha"
                  disabled={loading}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) handleFile(f);
                  }}
                />
              </label>

              <span className="k-small">Formato esperado: <Badge>{expectedFormat}</Badge></span>

              {charName && (
                <div className="ds-who">
                  <Monogram name={charName} size={44} />
                  <div>
                    <span className="k-small">Vai entrar na sua conta como</span>
                    <p className="k-h3">{charName}</p>
                  </div>
                </div>
              )}

              {error && <Note tone="bad">{error}</Note>}

              <Button size="lg" block icon={<Download />} onClick={handleImport} disabled={!payload || loading}>
                {loading ? "Importando…" : charName ? `Importar ${charName}` : "Importar personagem"}
              </Button>
            </div>
          </Panel>

          <Panel eyebrow="Passo a passo" title="Como trazer uma ficha">
            <ol className="ds-steps">
              {HOW.map((h) => (
                <li key={h.title}>
                  <span className="k-text"><strong>{h.title}</strong>{h.text}</span>
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </Page>
    </div>
  );
}
