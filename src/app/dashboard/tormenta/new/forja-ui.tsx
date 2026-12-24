import type { CSSProperties, ReactNode } from "react";
import { Badge, Panel, Pick, cx } from "@/components/kit";
import { StepIntro } from "@/components/creation/forge-ui";
import "./forja.css";

// Peças compartilhadas pelas etapas da Forja. Ficam no módulo (nunca dentro do
// corpo de um componente) para os campos de texto não perderem o foco a cada
// render.

/** Cabeçalho de uma etapa: título curto e a frase que explica a decisão. */
export function Etapa({ titulo, lead, children }: { titulo: ReactNode; lead?: ReactNode; children: ReactNode }) {
  return (
    <div className="k-stack" style={{ "--k-gap": "var(--sp-6)" } as CSSProperties}>
      <StepIntro title={titulo} lead={lead} />
      {children}
    </div>
  );
}

/** Bloco de decisão: título, contador "2/3" que fica verde ao completar e o conteúdo. Campo único usa `obrigatorio` (selo "Obrigatório" → "Pronto"), que um "0/1" não diz nada. */
export function Bloco({ titulo, nota, atual, total, opcional, obrigatorio, children }: {
  titulo: ReactNode; nota?: ReactNode; atual?: number; total?: number; opcional?: boolean; obrigatorio?: boolean; children: ReactNode;
}) {
  const feito = atual !== undefined && total !== undefined && atual >= total;
  return (
    <Panel
      pad="tight"
      title={titulo}
      actions={
        <>
          {opcional && <Badge>Opcional</Badge>}
          {obrigatorio !== undefined && <Badge tone={obrigatorio ? "accent" : "good"}>{obrigatorio ? "Obrigatório" : "Pronto"}</Badge>}
          {total !== undefined && <Badge tone={feito ? "good" : "accent"}>{atual}/{total}</Badge>}
        </>
      }
    >
      <div className="k-stack">
        {nota && <p className="k-small">{nota}</p>}
        {children}
      </div>
    </Panel>
  );
}

/** Grade de cartões de escolha. */
export function Grade({ min = 180, children }: { min?: number; children: ReactNode }) {
  return <div className="k-grid" style={{ "--k-min": `${min}px` } as CSSProperties}>{children}</div>;
}

/** Cartão de escolha com título, texto e uma linha de destaque. */
export function Escolha({ on, onClick, titulo, texto, meta, disabled, title }: {
  on: boolean; onClick: () => void; titulo: ReactNode; texto?: ReactNode; meta?: ReactNode; disabled?: boolean; title?: string;
}) {
  return (
    <Pick selected={on} onClick={onClick} disabled={disabled} title={title} className="tf-opt">
      <span className="tf-opt__title">{titulo}</span>
      {texto && <span className="tf-opt__text">{texto}</span>}
      {meta && <span className="tf-opt__meta">{meta}</span>}
    </Pick>
  );
}

export function Fatos({ itens }: { itens: { k: string; v: ReactNode; hot?: boolean }[] }) {
  return (
    <dl className="tf-facts">
      {itens.map((f) => (
        <div key={f.k}>
          <dt>{f.k}</dt>
          <dd data-hot={f.hot || undefined}>{f.v}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Habilidades({ itens }: { itens: { name: string; description: string }[] }) {
  return (
    <ul className="tf-feats">
      {itens.map((t) => (
        <li key={t.name}><b>{t.name}</b><span>{t.description}</span></li>
      ))}
    </ul>
  );
}

/** Painel do item escolhido: nome, descrição e o que ele traz. */
export function Detalhe({ eyebrow, nome, descricao, children }: { eyebrow?: ReactNode; nome: ReactNode; descricao?: ReactNode; children: ReactNode }) {
  return (
    <Panel tone="glow" eyebrow={eyebrow} title={nome} className="tf-detail">
      <div className="k-stack">
        {descricao && <p className="k-text">{descricao}</p>}
        {children}
      </div>
    </Panel>
  );
}

export function Citacao({ children }: { children: ReactNode }) {
  return <blockquote className="tf-quote">{children}</blockquote>;
}

export function Sub({ titulo, children, className }: { titulo: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cx("tf-sub", className)}>
      <h3 className="k-h3">{titulo}</h3>
      {children}
    </div>
  );
}
