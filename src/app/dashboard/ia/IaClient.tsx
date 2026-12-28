"use client";

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRight, Check, Copy, Dices, ExternalLink, RotateCcw, ScrollText, Send, Sparkles, Square, User } from "lucide-react";
import { Badge, Button, Chip, Field, Input, Note, Page, PageHead, Panel, Pick, Select, Textarea } from "@/components/kit";
import { SYSTEM_NAME } from "@/components/ui/systemArt";
import { systemVars } from "@/components/ui/systemTheme";
import type { PlaySystem } from "@/components/play/theme";
import { IA_FOCOS, IA_MODES, montaPrimeiraMensagem, montaSistema, rolaDado, type IaMode } from "@/lib/ia/prompts";
import { IA_PROVIDERS, chamaIa, type IaMensagem, type IaProvider } from "@/lib/ia/providers";
import { Markdown } from "./Markdown";
import { FanFooterFor } from "@/components/ui/FanNotices";
import "./oraculo.css";

const STORE = "rpglab:ia";
const DADOS = [4, 6, 8, 10, 12, 20, 100] as const;

// Frases que giram enquanto o Oráculo escreve, no clima de cada modo.
const FRASES: Record<IaMode, string[]> = {
  campanha: [
    "O Oráculo consulta os astros da campanha…",
    "Traçando as fronteiras do mundo…",
    "Dando um nome ao grande inimigo…",
    "Plantando segredos nas estalagens…",
    "Amarrando os fios da trama…",
    "Ajeitando a mesa para a primeira sessão…",
  ],
  personagem: [
    "Abrindo o diário do herói…",
    "Gravando cicatrizes e promessas…",
    "Escolhendo um segredo para guardar…",
    "Sorteando aliados e rivais…",
    "Afinando a voz do personagem…",
  ],
  aventura: [
    "O Mestre acende a primeira tocha…",
    "Armando a cena de abertura…",
    "Os dados rolam atrás do escudo…",
    "Algo respira no escuro…",
    "Ouvem-se passos no corredor…",
  ],
};

function Pensando({ mode }: { mode: IaMode }) {
  const frases = FRASES[mode];
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((n) => (n + 1) % frases.length), 2200);
    return () => clearInterval(t);
  }, [frases.length]);

  return (
    <div className="or-think" role="status" aria-label="O Oráculo está escrevendo">
      <Dices aria-hidden />
      <p key={i}>{frases[i]}</p>
    </div>
  );
}

interface Config { provider: IaProvider; model: string; apiKey: string; lembrar: boolean }

// A chave fica no sessionStorage (some ao fechar a aba). Só vai para o
// localStorage se o usuário marcar "lembrar neste navegador".
function lerConfig(): Config | null {
  try {
    const raw = localStorage.getItem(STORE) ?? sessionStorage.getItem(STORE);
    return raw ? (JSON.parse(raw) as Config) : null;
  } catch { return null; }
}
function salvarConfig(c: Config) {
  try {
    localStorage.removeItem(STORE);
    sessionStorage.removeItem(STORE);
    (c.lembrar ? localStorage : sessionStorage).setItem(STORE, JSON.stringify(c));
  } catch { /* navegador sem storage: segue só na memória */ }
}

const ICONE_MODO: Record<IaMode, ReactNode> = {
  campanha: <ScrollText aria-hidden />, personagem: <User aria-hidden />, aventura: <Dices aria-hidden />,
};

export function IaClient({ systems }: { systems: PlaySystem[] }) {
  const [cfg, setCfg] = useState<Config>({ provider: "anthropic", model: IA_PROVIDERS[0].modelos[0], apiKey: "", lembrar: false });
  const [mode, setMode] = useState<IaMode>("campanha");
  const [system, setSystem] = useState<PlaySystem>(systems[0] ?? "dnd");
  const [foco, setFoco] = useState("");
  const [detalhes, setDetalhes] = useState("");
  const [jogador, setJogador] = useState("");

  const [msgs, setMsgs] = useState<IaMensagem[]>([]);
  const [parcial, setParcial] = useState("");
  const [entrada, setEntrada] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [copiado, setCopiado] = useState(false);
  // Painel da chave começa aberto; fecha no "Pronto" ou quando já há chave salva.
  // (Fechar sozinho ao digitar a 1ª letra fazia o campo sumir no meio da colagem.)
  const [editandoChave, setEditandoChave] = useState(true);
  const abortRef = useRef<AbortController | null>(null);
  const fimRef = useRef<HTMLDivElement>(null);
  const sistemaRef = useRef("");

  useEffect(() => {
    const salvo = lerConfig();
    if (!salvo) return;
    // Modelo salvo que saiu da lista (ex.: um Gemini aposentado) volta ao padrão.
    const p = IA_PROVIDERS.find((x) => x.id === salvo.provider) ?? IA_PROVIDERS[0];
    if (!p.modelos.includes(salvo.model)) salvo.model = p.modelos[0];
    salvo.provider = p.id;
    setCfg(salvo); // eslint-disable-line react-hooks/set-state-in-effect -- leitura única do storage
    if (salvo.apiKey) setEditandoChave(false);
  }, []);
  useEffect(() => { fimRef.current?.scrollIntoView({ block: "end", behavior: "smooth" }); }, [msgs.length, parcial]);

  const prov = IA_PROVIDERS.find((p) => p.id === cfg.provider)!;
  const atualiza = (parte: Partial<Config>) => {
    const novo = { ...cfg, ...parte };
    setCfg(novo);
    salvarConfig(novo);
  };

  async function envia(historico: IaMensagem[]) {
    setErro("");
    setCarregando(true);
    setParcial("");
    setMsgs(historico);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    try {
      const texto = await chamaIa({
        provider: cfg.provider, apiKey: cfg.apiKey, model: cfg.model,
        system: sistemaRef.current, messages: historico,
        onText: setParcial, signal: ctrl.signal,
      });
      setMsgs([...historico, { role: "assistant", content: texto }]);
    } catch (e) {
      if (!ctrl.signal.aborted) setErro(e instanceof Error ? e.message : "Não deu para falar com o provedor. Confira a chave e tente de novo.");
      // Devolve a última fala do usuário para a caixa, para não perder o que digitou.
      if (historico.length > 1) setEntrada(historico[historico.length - 1].content);
      setMsgs(historico.length > 1 ? historico.slice(0, -1) : []);
    } finally {
      setParcial("");
      setCarregando(false);
      abortRef.current = null;
    }
  }

  function comeca() {
    const pedido = { mode, system, foco, detalhes, jogador };
    sistemaRef.current = montaSistema(pedido);
    void envia([{ role: "user", content: montaPrimeiraMensagem(pedido) }]);
  }

  function continua() {
    const t = entrada.trim();
    if (!t || carregando) return;
    setEntrada("");
    void envia([...msgs, { role: "user", content: t }]);
  }

  function rola(lados: number) {
    const r = rolaDado(lados);
    setEntrada((v) => `${v}${v && !v.endsWith(" ") ? " " : ""}${r}`);
  }

  function reinicia() {
    abortRef.current?.abort();
    setMsgs([]); setParcial(""); setErro(""); setEntrada("");
  }

  async function copia() {
    const texto = msgs.filter((m) => m.role === "assistant").map((m) => m.content).join("\n\n---\n\n");
    try { await navigator.clipboard.writeText(texto); setCopiado(true); setTimeout(() => setCopiado(false), 1800); } catch { /* sem permissão */ }
  }

  const emConversa = msgs.length > 0;
  const semChave = !cfg.apiKey.trim();
  const chaveAberta = editandoChave || semChave;
  const modoAtual = IA_MODES.find((m) => m.id === mode)!;

  const conexao = chaveAberta ? (
    <Panel className="or-conn-panel" title="Conectar sua IA" eyebrow="Antes de tudo" actions={!semChave && <Button size="sm" variant="ghost" icon={<Check />} onClick={() => setEditandoChave(false)}>Guardar</Button>}>
      <div className="k-stack">
        <Field label="Provedor" htmlFor="ia-prov">
          <Select id="ia-prov" value={cfg.provider}
            onChange={(e) => {
              const p = IA_PROVIDERS.find((x) => x.id === e.target.value)!;
              atualiza({ provider: p.id, model: p.modelos[0] });
            }}>
            {IA_PROVIDERS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
          </Select>
        </Field>
        {/* Lista fechada, não campo de texto: o Chrome tratava o texto livre
            como "usuário" do campo de senha logo abaixo e oferecia logins salvos. */}
        <Field label="Modelo" htmlFor="ia-model">
          <Select id="ia-model" value={cfg.model} onChange={(e) => atualiza({ model: e.target.value })}>
            {prov.modelos.map((m) => <option key={m} value={m}>{m}</option>)}
          </Select>
        </Field>
        <Field label="Chave de API" htmlFor="ia-key">
          <Input id="ia-key" name="ia-api-key" type="password" autoComplete="new-password"
            data-1p-ignore data-lpignore="true" spellCheck={false}
            placeholder={prov.chaveDica} value={cfg.apiKey}
            onChange={(e) => atualiza({ apiKey: e.target.value.trim() })} />
        </Field>
        <label className="or-check">
          <input type="checkbox" checked={cfg.lembrar} onChange={(e) => atualiza({ lembrar: e.target.checked })} />
          Lembrar neste navegador
        </label>
        <a className="or-link" href={prov.painel} target="_blank" rel="noopener noreferrer">
          Onde consigo uma chave?<ExternalLink aria-hidden />
        </a>
        <Note tone="good">
          A chave viaja do seu navegador direto ao provedor. Ela não passa pelo servidor do Ficha Forge e não é gravada no banco.
        </Note>
      </div>
    </Panel>
  ) : (
    <Panel className="or-conn-panel" pad="tight">
      <div className="or-conn">
        <span className="or-conn__dot" aria-hidden />
        <span className="or-conn__txt">
          <strong>{prov.label}</strong>
          <span>{cfg.model} · chave {cfg.lembrar ? "guardada neste navegador" : "só nesta aba"}</span>
        </span>
        <Button size="sm" onClick={() => setEditandoChave(true)}>Trocar</Button>
      </div>
    </Panel>
  );

  const rotuloFoco = mode === "campanha" ? "Estilo de campanha" : mode === "personagem" ? "Classe ou papel" : "Tema da aventura";
  const rotuloDetalhes = mode === "campanha" ? "Ideia inicial ou campanha em andamento" : mode === "personagem" ? "Conceito do personagem" : "Preferências";

  const preparo = (
    <div className="k-stack k-stagger">
      <Panel eyebrow="Passo 1" title="O que o Oráculo vai criar?">
        <div className="k-grid" role="group" aria-label="O que criar" style={{ "--k-min": "180px" } as CSSProperties}>
          {IA_MODES.map((m) => (
            <Pick key={m.id} className="or-pick" selected={mode === m.id} onClick={() => { setMode(m.id); setFoco(""); }}>
              {ICONE_MODO[m.id]}
              <strong>{m.label}</strong>
              <span>{m.desc}</span>
            </Pick>
          ))}
        </div>
      </Panel>

      <Panel eyebrow="Passo 2" title="Com as regras de qual sistema?">
        <div className="or-sys" role="group" aria-label="Sistema">
          {systems.map((id) => (
            <Chip key={id} on={system === id} style={systemVars(id)} onClick={() => setSystem(id)}>
              <i aria-hidden />{SYSTEM_NAME[id]}
            </Chip>
          ))}
        </div>
      </Panel>

      <Panel eyebrow="Passo 3 · opcional" title="Dê o tom">
        <div className="k-stack">
          <Field label={rotuloFoco} htmlFor="ia-foco">
            <Input id="ia-foco" value={foco} maxLength={200} placeholder="Escreva ou toque numa sugestão" onChange={(e) => setFoco(e.target.value)} />
          </Field>
          <div className="k-row" style={{ "--k-gap": "var(--sp-2)" } as CSSProperties}>
            {IA_FOCOS[mode].map((f) => (
              <Chip key={f} on={foco === f} onClick={() => setFoco(foco === f ? "" : f)}>{f}</Chip>
            ))}
          </div>

          {mode === "aventura" && (
            <Field label="Quem é o seu personagem?" htmlFor="ia-jog">
              <Input id="ia-jog" value={jogador} maxLength={200} placeholder="Ex.: Kara, mercenária humana de nível 3" onChange={(e) => setJogador(e.target.value)} />
            </Field>
          )}

          <Field label={rotuloDetalhes} htmlFor="ia-det" hint={`${detalhes.length}/2000`}>
            <Textarea id="ia-det" rows={4} maxLength={2000} value={detalhes}
              placeholder={mode === "campanha" ? "Cole o resumo da sua campanha para receber ideias que encaixem nela, ou deixe vazio." : "Deixe vazio para o Oráculo surpreender."}
              onChange={(e) => setDetalhes(e.target.value)} />
          </Field>
        </div>
      </Panel>
    </div>
  );

  const conversa = (
    <Panel
      title={`${modoAtual.label} · ${SYSTEM_NAME[system]}`}
      eyebrow="Conversa"
      actions={<>
        <Button size="sm" variant="ghost" icon={copiado ? <Check /> : <Copy />} onClick={copia}>{copiado ? "Copiado" : "Copiar respostas"}</Button>
        <Button size="sm" icon={<RotateCcw />} onClick={reinicia}>Nova conversa</Button>
      </>}
    >
      <div className="or-log" aria-live="polite">
        {msgs.map((m, i) => i === 0 ? null : (
          <div key={i} className={`or-msg or-msg--${m.role}`}>
            {m.role === "assistant" ? <div className="or-md"><Markdown texto={m.content} /></div> : <p>{m.content}</p>}
          </div>
        ))}
        {carregando && (
          parcial
            ? <div className="or-msg or-msg--assistant"><div className="or-md"><Markdown texto={parcial} /></div></div>
            : <Pensando mode={mode} />
        )}
        <div ref={fimRef} />
      </div>

      <p className="k-small" style={{ marginTop: "var(--sp-3)" }}>
        Texto gerado por inteligência artificial. Pode ter erros: revise antes de usar, e não publique como conteúdo oficial do jogo.
      </p>

      {erro && <div style={{ marginTop: "var(--sp-4)" }}><Note tone="bad">{erro}</Note></div>}

      <div className="k-dock" style={{ marginTop: "var(--sp-4)", flexDirection: "column", alignItems: "stretch" }}>
        {mode === "aventura" && (
          <div className="or-roll" role="group" aria-label="Rolar dado na caixa de texto">
            {DADOS.map((d) => <Chip key={d} on={false} onClick={() => rola(d)}>d{d}</Chip>)}
          </div>
        )}
        <form className="or-compose" onSubmit={(e) => { e.preventDefault(); continua(); }}>
          <Textarea rows={2} value={entrada} maxLength={2000}
            aria-label={mode === "aventura" ? "O que você faz?" : "Peça um ajuste"}
            placeholder={mode === "aventura" ? "O que você faz? Quando o Mestre pedir, role um dado acima." : "Peça um ajuste: mais sombrio, outro vilão, detalhe a sessão 2…"}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); continua(); } }}
            onChange={(e) => setEntrada(e.target.value)} />
          {carregando
            ? <Button icon={<Square />} onClick={() => abortRef.current?.abort()}>Interromper</Button>
            : <Button type="submit" variant="primary" icon={<Send />} disabled={!entrada.trim()}>Enviar</Button>}
        </form>
      </div>
    </Panel>
  );

  return (
    <Page width="wide">
      <PageHead
        eyebrow="Oráculo"
        title={<>Um mestre auxiliar <span className="k-hl">sempre de plantão</span></>}
        lead="Peça uma campanha, um personagem ou jogue uma aventura solo. As respostas seguem as regras do sistema que você escolher."
      />
      <div className="k-split or-split" style={{ ...systemVars(system), "--k-aside": "360px" } as CSSProperties}>
        <div style={{ minWidth: 0 }}>{emConversa ? conversa : preparo}</div>
        <aside className="or-side">
          {conexao}
          {!emConversa && (
            <Panel tone="glow" eyebrow="Pedido" title="Pronto para gerar?">
              <div className="k-stack">
                <p className="or-sum">{modoAtual.label} · {SYSTEM_NAME[system]}{foco ? ` · ${foco}` : ""}</p>
                {erro && <Note tone="bad">{erro}</Note>}
                {semChave && <Badge tone="gold">Falta a chave de API</Badge>}
                <Button variant="primary" size="lg" block icon={carregando ? undefined : <Sparkles />} iconEnd={<ArrowRight />} disabled={semChave || carregando} onClick={comeca}>
                  {carregando ? "Consultando o Oráculo…" : mode === "aventura" ? "Abrir a aventura" : "Consultar o Oráculo"}
                </Button>
              </div>
            </Panel>
          )}
        </aside>
      </div>
      <FanFooterFor system={system} />
    </Page>
  );
}
