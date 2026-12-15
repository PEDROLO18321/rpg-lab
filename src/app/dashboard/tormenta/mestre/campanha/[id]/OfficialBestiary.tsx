"use client";

import { useId, useMemo, useState, type ReactNode } from "react";
import { Plus, Search } from "lucide-react";
import { Badge, Button, Chip, Dialog, Empty, Field, Input, Note, Panel, Select, Stat } from "@/components/kit";
import type { TormentaApi } from "@/lib/tormenta/useTormentaCampaign";
import { BESTIARY, buscar, familias, type Criatura } from "@/lib/tormenta/bestiary";

const POR_PAGINA = 60;

const ATTR_KEYS: { key: keyof Criatura["atributos"]; label: string }[] = [
  { key: "for", label: "For" }, { key: "des", label: "Des" }, { key: "con", label: "Con" },
  { key: "int", label: "Int" }, { key: "sab", label: "Sab" }, { key: "car", label: "Car" },
];

const TIPOS = [...new Set(BESTIARY.map((c) => c.tipo).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
const FAMILIAS = familias();
// Ids de pares JdA/Ameaças: a versão -jda só é escondida se a -ameacas existe de fato.
const IDS = new Set(BESTIARY.map((c) => c.id));
const temVersaoAmeacas = (c: Criatura) => c.id.endsWith("-jda") && IDS.has(c.id.replace(/-jda$/, "-ameacas"));

const FONTE_NOME = { JdA: "Livro Básico (Jogo do Ano)", "Ameaças": "Ameaças de Arton" } as const;

const sinal = (n: number) => (n >= 0 ? `+${n}` : `${n}`);

// A faixa de ND dá noção de perigo de relance; o número sempre aparece.
function ndTom(nd: number): "good" | "gold" | "accent" | "bad" {
  if (nd <= 1) return "good";
  if (nd <= 4) return "gold";
  if (nd <= 10) return "accent";
  return "bad";
}

function Linha({ rotulo, children }: { rotulo: string; children: ReactNode }) {
  return (
    <div className="mz-kv__row">
      <dt>{rotulo}</dt>
      <dd>{children}</dd>
    </div>
  );
}

function FichaCriatura({ c, api }: { c: Criatura; api: TormentaApi }) {
  const [qtd, setQtd] = useState(0);
  const [ultima, setUltima] = useState<number | null>(null);
  const [erro, setErro] = useState(false);

  async function adicionar() {
    const d20 = Math.floor(Math.random() * 20) + 1;
    const initiative = d20 + c.iniciativa;
    setErro(false);
    try {
      await api.addChild("combatants", {
        name: c.nome, initiative, pv: c.pv, maxPv: c.pv, pm: c.pm ?? null, maxPm: c.pm ?? null,
        defense: c.defesa, conditions: [], isPlayer: false, order: api.campaign.combatants.length,
      });
      setQtd((n) => n + 1);
      setUltima(initiative);
    } catch {
      setErro(true);
    }
  }

  const nomeAtq = (t: string) => (t === "corpo a corpo" ? "Corpo a corpo" : "À distância");

  return (
    <div className="k-stack">
      <div className="k-row">
        <Badge>{c.tipo}{c.subtipo ? ` (${c.subtipo})` : ""}</Badge>
        <Badge tone={ndTom(c.nd)}>ND {c.ndTexto}</Badge>
        <span className="k-small">{c.tamanho}{c.papel && ` · ${c.papel}`}</span>
      </div>

      <div className="k-grid mz-stats">
        <Stat label="Defesa" value={c.defesa} />
        <Stat label="PV" value={c.pv} />
        {c.pm !== undefined && <Stat label="PM" value={c.pm} />}
        <Stat label="Inic." value={sinal(c.iniciativa)} />
      </div>

      <dl className="mz-kv">
        <Linha rotulo="Percepção">{sinal(c.percepcao)}{c.percepcaoNota && ` ${c.percepcaoNota}`}{c.sentidos.length > 0 && `, ${c.sentidos.join(", ")}`}</Linha>
        <Linha rotulo="Defesa e resistências">{c.defesa}{c.defesaNota && ` ${c.defesaNota}`} · Fort {sinal(c.fort)} · Ref {sinal(c.ref)} · Von {sinal(c.von)}{c.resistencias && ` · ${c.resistencias}`}</Linha>
        {c.pvNota && <Linha rotulo="Nota de PV">{c.pvNota}</Linha>}
        <Linha rotulo="Deslocamento">{c.deslocamento}</Linha>
      </dl>

      <div className="k-grid mz-attrs">
        {ATTR_KEYS.map(({ key, label }) => {
          const v = c.atributos[key];
          return <Stat key={key} label={label} value={v === null ? "—" : v} />;
        })}
      </div>

      {c.ataques.length > 0 && (
        <div className="k-stack">
          <h3 className="k-eyebrow">Ataques</h3>
          {c.ataques.map((a, i) => (
            <div key={i} className="mz-block mz-block--act">
              <p className="mz-block__name">{nomeAtq(a.tipo)}</p>
              <p className="k-text">{a.texto}</p>
            </div>
          ))}
        </div>
      )}

      {c.habilidades.length > 0 && (
        <div className="k-stack">
          <h3 className="k-eyebrow">Habilidades</h3>
          {c.habilidades.map((h, i) => (
            <div key={i} className="mz-block">
              <p className="mz-block__name">{h.nome}</p>
              <p className="k-text">{h.texto}</p>
            </div>
          ))}
        </div>
      )}

      <dl className="mz-kv">
        {c.pericias && <Linha rotulo="Perícias">{c.pericias}</Linha>}
        {c.equipamento && <Linha rotulo="Equipamento">{c.equipamento}</Linha>}
        <Linha rotulo="Tesouro">{c.tesouro || "—"}</Linha>
      </dl>
      <p className="k-small">{FONTE_NOME[c.source]}, p. {c.page} · {c.familia}</p>

      <div className="k-stack">
        <Button variant="primary" icon={<Plus />} onClick={adicionar}>Levar ao combate</Button>
        <div role="status">
          {erro && <Note tone="bad">Não deu para adicionar. Tente de novo.</Note>}
          {!erro && qtd > 0 && <Note tone="good">Entrou no combate com iniciativa {ultima}{qtd > 1 ? ` · ${qtd} vezes` : ""}.</Note>}
        </div>
      </div>
    </div>
  );
}

export function OfficialBestiary({ api }: { api: TormentaApi }) {
  const [texto, setTexto] = useState("");
  const [ndMin, setNdMin] = useState("");
  const [ndMax, setNdMax] = useState("");
  const [familia, setFamilia] = useState("");
  const [tipo, setTipo] = useState("");
  const [fonte, setFonte] = useState("");
  const [mostrarJda, setMostrarJda] = useState(false);
  const [limite, setLimite] = useState(POR_PAGINA);
  const [selecionada, setSelecionada] = useState<Criatura | null>(null);
  const ids = { q: useId(), min: useId(), max: useId(), fam: useId(), tipo: useId(), fonte: useId() };

  // Qualquer mudança de filtro volta à primeira página, senão o "mostrar mais" fica órfão.
  const filtro = <T,>(set: (v: T) => void) => (v: T) => { set(v); setLimite(POR_PAGINA); };

  const lista = useMemo(() => {
    const min = ndMin.trim() === "" ? undefined : Number(ndMin.replace(",", "."));
    const max = ndMax.trim() === "" ? undefined : Number(ndMax.replace(",", "."));
    return buscar({
      texto,
      ndMin: min !== undefined && Number.isFinite(min) ? min : undefined,
      ndMax: max !== undefined && Number.isFinite(max) ? max : undefined,
      tipo,
    }).filter((c) => {
      if (familia && c.familia !== familia) return false;
      if (fonte && c.source !== fonte) return false;
      // Filtrar por fonte JdA já é pedir as versões do Livro Básico.
      if (!mostrarJda && fonte !== "JdA" && temVersaoAmeacas(c)) return false;
      return true;
    });
  }, [texto, ndMin, ndMax, familia, tipo, fonte, mostrarJda]);

  return (
    <div className="mz-tool">
      <Panel title="Acervo oficial" eyebrow={`${BESTIARY.length} criaturas`}>
        <div className="k-stack">
          <div className="mz-filters mz-filters--wide">
            <Field label="Buscar" htmlFor={ids.q} className="mz-grow">
              <div className="mz-search">
                <Search aria-hidden />
                <Input id={ids.q} value={texto} onChange={(e) => filtro(setTexto)(e.target.value)} placeholder="Nome da criatura" />
              </div>
            </Field>
            <Field label="ND mínimo" htmlFor={ids.min}><Input id={ids.min} inputMode="decimal" value={ndMin} onChange={(e) => filtro(setNdMin)(e.target.value)} placeholder="1/2" /></Field>
            <Field label="ND máximo" htmlFor={ids.max}><Input id={ids.max} inputMode="decimal" value={ndMax} onChange={(e) => filtro(setNdMax)(e.target.value)} placeholder="10" /></Field>
            <Field label="Família" htmlFor={ids.fam}>
              <Select id={ids.fam} value={familia} onChange={(e) => filtro(setFamilia)(e.target.value)}>
                <option value="">Todas</option>
                {FAMILIAS.map((f) => <option key={f} value={f}>{f}</option>)}
              </Select>
            </Field>
            <Field label="Tipo" htmlFor={ids.tipo}>
              <Select id={ids.tipo} value={tipo} onChange={(e) => filtro(setTipo)(e.target.value)}>
                <option value="">Todos</option>
                {TIPOS.map((t) => <option key={t} value={t}>{t}</option>)}
              </Select>
            </Field>
            <Field label="Livro" htmlFor={ids.fonte}>
              <Select id={ids.fonte} value={fonte} onChange={(e) => filtro(setFonte)(e.target.value)}>
                <option value="">Todos</option>
                <option value="JdA">Livro Básico</option>
                <option value="Ameaças">Ameaças de Arton</option>
              </Select>
            </Field>
          </div>
          <div className="k-row">
            <Chip on={mostrarJda} onClick={() => filtro(setMostrarJda)(!mostrarJda)}>Incluir versões do Livro Básico repetidas em Ameaças</Chip>
          </div>
        </div>
      </Panel>

      <p className="k-small" aria-live="polite">{lista.length} {lista.length === 1 ? "criatura" : "criaturas"}</p>

      {lista.length === 0 ? (
        <Empty icon={<Search />} title="Nenhuma criatura assim">Afrouxe os filtros ou procure por outro nome.</Empty>
      ) : (
        <div className="k-grid mz-cards">
          {lista.slice(0, limite).map((c) => (
            <button key={c.id} type="button" className="mz-creature" onClick={() => setSelecionada(c)}>
              <span className="k-row k-row--between">
                <Badge>{c.tipo}</Badge>
                <Badge tone={ndTom(c.nd)}>ND {c.ndTexto}</Badge>
              </span>
              <strong className="mz-creature__name">{c.nome}</strong>
              <span className="k-small">{c.tamanho} · PV {c.pv} · Defesa {c.defesa}</span>
            </button>
          ))}
        </div>
      )}

      {lista.length > limite && (
        <div className="k-row mz-center-row">
          <Button onClick={() => setLimite((n) => n + POR_PAGINA)}>Mostrar mais ({lista.length - limite} restantes)</Button>
        </div>
      )}

      <Dialog open={!!selecionada} onClose={() => setSelecionada(null)} size="lg" title={selecionada ? <span className="mz-dtitle">{selecionada.nome}</span> : ""}>
        {selecionada && <FichaCriatura key={selecionada.id} c={selecionada} api={api} />}
      </Dialog>
    </div>
  );
}
