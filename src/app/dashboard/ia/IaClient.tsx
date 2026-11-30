"use client";

import { useEffect, useRef, useState } from "react";
import { PageHeader } from "@/components/ui/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { SYSTEM_NAME, SYSTEM_ORDER } from "@/components/ui/systemArt";
import { systemVars } from "@/components/ui/systemTheme";
import type { PlaySystem } from "@/components/play/theme";
import { IA_FOCOS, IA_MODES, montaPrimeiraMensagem, montaSistema, rolaDado, type IaMode } from "@/lib/ia/prompts";
import { IA_PROVIDERS, chamaIa, type IaMensagem, type IaProvider } from "@/lib/ia/providers";
import { Markdown } from "./Markdown";
import "./ia.css";

const STORE = "rpglab:ia";
const DADOS = [4, 6, 8, 10, 12, 20, 100] as const;

// Frases que giram enquanto a IA trabalha, no clima de cada modo.
const FRASES: Record<IaMode, string[]> = {
  campanha: [
    "Rolando os dados do destino…",
    "Desenhando o mapa do mundo…",
    "Acordando o vilão…",
    "Escondendo segredos nas tavernas…",
    "Afiando os ganchos da trama…",
    "Preparando a primeira sessão…",
  ],
  personagem: [
    "Folheando o passado do herói…",
    "Forjando cicatrizes e lembranças…",
    "Sussurrando um segredo…",
    "Escolhendo aliados e inimigos…",
    "Dando voz ao personagem…",
  ],
  aventura: [
    "O Mestre ajeita o escudo…",
    "Acendendo as tochas…",
    "Montando a cena de abertura…",
    "Rolando atrás do escudo…",
    "Algo se move nas sombras…",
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
    <div className="ia-thinking" role="status" aria-label="A IA está escrevendo">
      <span className="ia-thinking__die" aria-hidden><Icon name="dice" size={28} /></span>
      <div className="ia-thinking__body">
        <p key={i} className="ia-thinking__text">{frases[i]}</p>
        <span className="ia-thinking__dots" aria-hidden><i /><i /><i /></span>
      </div>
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

const ICONE_MODO: Record<IaMode, "scroll" | "user" | "dice"> = { campanha: "scroll", personagem: "user", aventura: "dice" };

export function IaClient() {
  const [cfg, setCfg] = useState<Config>({ provider: "anthropic", model: IA_PROVIDERS[0].modelos[0], apiKey: "", lembrar: false });
  const [mode, setMode] = useState<IaMode>("campanha");
  const [system, setSystem] = useState<PlaySystem>("dnd");
  const [foco, setFoco] = useState("");
  const [detalhes, setDetalhes] = useState("");
  const [jogador, setJogador] = useState("");

  const [msgs, setMsgs] = useState<IaMensagem[]>([]);
  const [parcial, setParcial] = useState("");
  const [entrada, setEntrada] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [copiado, setCopiado] = useState(false);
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
      if (!ctrl.signal.aborted) setErro(e instanceof Error ? e.message : "Falha ao falar com o provedor.");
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

  return (
    <main id="conteudo" className="ia-main" style={systemVars(system)}>
      <PageHeader
        eyebrow="Mestre IA"
        title={<>Sua IA, <span className="ui-hl">treinada para a mesa</span></>}
        subtitle="Use a chave da IA que você já tem. Ideias de campanha, história de personagem ou uma aventura rápida, sempre no sistema escolhido."
      />

      <div className={`ia-grid${emConversa ? " ia-grid--chat" : ""}`}>
        <aside className="ia-side">
          <Card padding="lg" className="ia-card">
            <h2 className="ia-h2"><Icon name="lock" size={20} />Sua chave</h2>
            <label className="ia-label" htmlFor="ia-prov">Provedor</label>
            <select id="ia-prov" className="ui-input" value={cfg.provider}
              onChange={(e) => {
                const p = IA_PROVIDERS.find((x) => x.id === e.target.value)!;
                atualiza({ provider: p.id, model: p.modelos[0] });
              }}>
              {IA_PROVIDERS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>

            <label className="ia-label" htmlFor="ia-model">Modelo</label>
            {/* Lista fechada, não campo de texto: o Chrome tratava o texto livre
                como "usuário" do campo de senha logo abaixo e oferecia logins salvos. */}
            <select id="ia-model" className="ui-input" value={cfg.model}
              onChange={(e) => atualiza({ model: e.target.value })}>
              {prov.modelos.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>

            <label className="ia-label" htmlFor="ia-key">Chave de API</label>
            <input id="ia-key" name="ia-api-key" className="ui-input" type="password" autoComplete="new-password"
              data-1p-ignore data-lpignore="true" spellCheck={false}
              placeholder={prov.chaveDica} value={cfg.apiKey}
              onChange={(e) => atualiza({ apiKey: e.target.value.trim() })} />

            <label className="ia-check">
              <input type="checkbox" checked={cfg.lembrar} onChange={(e) => atualiza({ lembrar: e.target.checked })} />
              Lembrar neste navegador
            </label>
            <a className="ia-link" href={prov.painel} target="_blank" rel="noopener noreferrer">
              Onde pego a chave?<Icon name="arrowRight" size={16} />
            </a>
            <p className="ia-note">
              A chave vai do seu navegador direto para o provedor. Ela não passa pelo servidor do RPG Lab
              e não é salva no banco. O uso é cobrado na sua conta do provedor.
            </p>
          </Card>
        </aside>

        <section className="ia-work">
          {!emConversa && (
            <>
              <div className="ia-modes" role="radiogroup" aria-label="O que você quer">
                {IA_MODES.map((m) => (
                  <button key={m.id} type="button" role="radio" aria-checked={mode === m.id}
                    className="ia-mode" onClick={() => { setMode(m.id); setFoco(""); }}>
                    <Icon name={ICONE_MODO[m.id]} size={24} />
                    <strong>{m.label}</strong>
                    <span>{m.desc}</span>
                  </button>
                ))}
              </div>

              <Card padding="lg" className="ia-card">
                <h2 className="ia-h2">Sistema</h2>
                <div className="ia-chips">
                  {SYSTEM_ORDER.map((id) => (
                    <button key={id} type="button" className="ia-chip" aria-pressed={system === id}
                      style={systemVars(id)} onClick={() => setSystem(id)}>{SYSTEM_NAME[id]}</button>
                  ))}
                </div>

                <label className="ia-label" htmlFor="ia-foco">
                  {mode === "campanha" ? "Tipo de campanha" : mode === "personagem" ? "Classe ou papel" : "Tema da aventura"}
                </label>
                <input id="ia-foco" className="ui-input" value={foco} maxLength={200}
                  placeholder="Opcional" onChange={(e) => setFoco(e.target.value)} />
                <div className="ia-chips ia-chips--sm">
                  {IA_FOCOS[mode].map((f) => (
                    <button key={f} type="button" className="ia-chip" aria-pressed={foco === f} onClick={() => setFoco(f)}>{f}</button>
                  ))}
                </div>

                {mode === "aventura" && (
                  <>
                    <label className="ia-label" htmlFor="ia-jog">Seu personagem</label>
                    <input id="ia-jog" className="ui-input" value={jogador} maxLength={200}
                      placeholder="Ex.: Kara, mercenária humana de nível 3" onChange={(e) => setJogador(e.target.value)} />
                  </>
                )}

                <label className="ia-label" htmlFor="ia-det">
                  {mode === "campanha" ? "Campanha que já existe ou ideia inicial" : mode === "personagem" ? "Conceito do personagem" : "Preferências"}
                </label>
                <textarea id="ia-det" className="ui-input ia-textarea" rows={4} maxLength={2000} value={detalhes}
                  placeholder={mode === "campanha" ? "Cole o resumo da sua campanha para receber ideias que encaixem nela, ou deixe em branco." : "Opcional"}
                  onChange={(e) => setDetalhes(e.target.value)} />

                {erro && <p role="alert" className="ia-erro"><Icon name="alert" size={16} />{erro}</p>}
                <Button size="lg" icon="sparkles" block loading={carregando} disabled={semChave} onClick={comeca}>
                  {mode === "aventura" ? "Começar a aventura" : "Gerar"}
                </Button>
                {semChave && <p className="ia-note">Cole a sua chave ao lado para liberar.</p>}
              </Card>
            </>
          )}

          {emConversa && (
            <Card padding="lg" className="ia-card ia-chat">
              <div className="ia-chat__head">
                <h2 className="ia-h2"><Icon name={ICONE_MODO[mode]} size={20} />
                  {IA_MODES.find((m) => m.id === mode)!.label} · {SYSTEM_NAME[system]}</h2>
                <div className="ia-chat__acts">
                  <Button variant="ghost" size="sm" icon={copiado ? "check" : "copy"} onClick={copia}>{copiado ? "Copiado" : "Copiar"}</Button>
                  <Button variant="secondary" size="sm" icon="reset" onClick={reinicia}>Recomeçar</Button>
                </div>
              </div>

              <div className="ia-log" aria-live="polite">
                {msgs.map((m, i) => i === 0 ? null : (
                  <div key={i} className={`ia-msg ia-msg--${m.role}`}>
                    {m.role === "assistant" ? <Markdown texto={m.content} /> : <p>{m.content}</p>}
                  </div>
                ))}
                {carregando && (
                  parcial
                    ? <div className="ia-msg ia-msg--assistant"><Markdown texto={parcial} /></div>
                    : <Pensando mode={mode} />
                )}
                <div ref={fimRef} />
              </div>

              {erro && <p role="alert" className="ia-erro"><Icon name="alert" size={16} />{erro}</p>}

              {mode === "aventura" && (
                <div className="ia-dados" aria-label="Rolar dado">
                  {DADOS.map((d) => (
                    <button key={d} type="button" className="ia-chip" onClick={() => rola(d)}>d{d}</button>
                  ))}
                </div>
              )}
              <form className="ia-input" onSubmit={(e) => { e.preventDefault(); continua(); }}>
                <textarea className="ui-input ia-textarea" rows={2} value={entrada} maxLength={2000}
                  aria-label={mode === "aventura" ? "O que você faz?" : "Peça um ajuste"}
                  placeholder={mode === "aventura" ? "O que você faz? Role o dado acima quando a IA pedir." : "Peça um ajuste: mais sombrio, outro vilão, detalhe a sessão 2…"}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); continua(); } }}
                  onChange={(e) => setEntrada(e.target.value)} />
                {carregando
                  ? <Button variant="secondary" icon="close" onClick={() => abortRef.current?.abort()}>Parar</Button>
                  : <Button type="submit" icon="arrowRight" disabled={!entrada.trim()}>Enviar</Button>}
              </form>
            </Card>
          )}
        </section>
      </div>
    </main>
  );
}
