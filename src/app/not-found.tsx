import { ButtonLink, Panel } from "@/components/kit";
import { BrandLink } from "@/components/ui/BrandMark";
import "./status-pages.css";

export default function NotFound() {
  return (
    <main id="conteudo" className="st">
      <BrandLink />
      <Panel tone="ring" pad="none" className="st__card">
        <span className="st__die" aria-hidden>
          <svg viewBox="0 0 24 24"><path d="M12 1.5 21.5 7v10L12 22.5 2.5 17V7z" /><path d="M12 6.5 17 15H7z" fill="none" /></svg>
          <b className="k-num">404</b>
        </span>
        <span className="k-eyebrow">Página não encontrada</span>
        <h1 className="st__title k-hl">Esta sala não está no mapa</h1>
        <p className="k-lead">O endereço pode ter mudado, ou nunca ter existido. Volte ao início ou siga para o Salão.</p>
        <div className="k-row" style={{ justifyContent: "center" }}>
          <ButtonLink href="/dashboard" variant="brand" size="lg">Abrir o Salão</ButtonLink>
          <ButtonLink href="/" variant="secondary" size="lg">Voltar ao início</ButtonLink>
        </div>
      </Panel>
    </main>
  );
}
