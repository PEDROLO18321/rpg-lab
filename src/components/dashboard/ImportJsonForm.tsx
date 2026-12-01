"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Field } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import type { PlaySystem } from "@/components/play/theme";
import { systemVars } from "@/components/ui/systemTheme";
import { SYSTEM_ART } from "@/components/ui/systemArt";
import "@/components/creation/creation.css";

interface Props {
  system: PlaySystem;
  systemLabel: string;
  expectedFormat: string;
  importUrl: string;
  redirectBase: string; // e.g. "/dashboard/dnd"
  onBack: () => void;
}

const HOW = [
  { title: "Exporte a ficha", text: "Na ficha original, use “Baixar JSON”." },
  { title: "Escolha o arquivo", text: "Clique na área ao lado ou arraste o .json para ela." },
  { title: "Confira e importe", text: "O nome do personagem aparece antes de você confirmar." },
];

export function ImportJsonForm({ system, systemLabel, expectedFormat, importUrl, redirectBase, onBack }: Props) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [payload, setPayload] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(file: File) {
    setError(null);
    setPayload(null);
    setFileName(file.name);
    try {
      const text = await file.text();
      const json = JSON.parse(text);
      if (json?.format !== expectedFormat) {
        setError(`Este arquivo não é uma ficha de ${systemLabel} exportada por este site.`);
        return;
      }
      if (!json.character?.name || typeof json.character.name !== "string") {
        setError("Arquivo incompleto: nome do personagem ausente.");
        return;
      }
      setPayload(json);
    } catch {
      setError("Arquivo inválido — não é um JSON legível.");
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
      if (!res.ok) throw new Error(json.error ?? "Erro ao importar personagem");
      router.push(`${redirectBase}/${json.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao importar personagem");
      setLoading(false);
    }
  }

  const state = error ? "error" : payload ? "ready" : "idle";

  return (
    <main id="conteudo" className="gen" style={systemVars(system)}>
      <div className="gen__art" aria-hidden>
        <Image src={SYSTEM_ART[system]} alt="" fill priority sizes="100vw" className="gen__art-img" />
      </div>

      <div className="gen__wrap">
        <Button variant="ghost" size="sm" icon="arrowLeft" onClick={onBack} disabled={loading} className="gen__back">
          Voltar
        </Button>

        <div className="gen__grid">
          <section className="gen__intro">
            <p className="gen__eyebrow">{systemLabel} · Importar JSON</p>
            <h1 className="gen__title">Importar <span className="cr-hl">personagem</span></h1>
            <p className="gen__lead">
              Traga uma ficha exportada deste site. O arquivo é conferido antes de virar um personagem novo na sua conta.
            </p>
            <p className="gen__what-title">Como funciona</p>
            <ol className="gen__what">
              {HOW.map((h, i) => (
                <li key={h.title}>
                  <span className="gen__what-n">{String(i + 1).padStart(2, "0")}</span>
                  <span><strong>{h.title}</strong><small>{h.text}</small></span>
                </li>
              ))}
            </ol>
          </section>

          <div className="gen__card">
            <div className="gen__card-head">
              <span className="gen__card-icon"><Icon name="download" size={20} /></span>
              <span>
                <strong>Arquivo da ficha</strong>
                <small>Formato esperado: <code>{expectedFormat}</code></small>
              </span>
            </div>

            <div className="imp__drop" data-state={state}>
              <span className="imp__drop-icon"><Icon name={payload ? "check" : error ? "alert" : "file"} size={24} /></span>
              <strong>{fileName ?? "Escolha ou arraste o arquivo .json"}</strong>
              <small>
                {payload ? "Pronto para importar." : error ? "Escolha outro arquivo." : fileName ? `Lendo ${fileName}…` : "Somente arquivos exportados por este site."}
              </small>
              <Field label="Arquivo JSON" className="sr-only"><input
                ref={fileRef}
                className="imp__input"
                type="file"
                accept="application/json,.json"
                disabled={loading}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleFile(f);
                }}
              /></Field>
            </div>

            {payload && (
              <div className="imp__who">
                <span className="wz-crest" data-on style={{ width: 40, height: 40, fontSize: 13 }} aria-hidden>
                  {((payload.character as { name?: string })?.name ?? "?").slice(0, 2).toUpperCase()}
                </span>
                <span>
                  <small>Personagem</small>
                  <strong>{(payload.character as { name?: string })?.name}</strong>
                </span>
              </div>
            )}

            {error && <p className="gen__error" role="alert"><Icon name="alert" size={16} />{error}</p>}

            <Button size="lg" block icon="download" onClick={handleImport} disabled={!payload} loading={loading}>
              {loading ? "Importando…" : "Importar Personagem"}
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
