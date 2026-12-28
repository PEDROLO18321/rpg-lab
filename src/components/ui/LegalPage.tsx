import type { ReactNode } from "react";
import { auth } from "@/lib/auth";
import { Page, PageHead, Panel } from "@/components/kit";
import { PublicActions } from "./PublicActions";
import { PublicBar } from "./PublicBar";
import { SiteFooter } from "./SiteFooter";
import { getT } from "@/lib/i18n/server";
import "@/app/licencas/licencas.css";

export interface LegalSection { title: string; body: ReactNode }

/** Página de texto legal (Privacidade e Termos): data no topo e um painel por assunto. */
export async function LegalPage({ title, lead, updated, sections, path }: { title: string; lead: string; updated: string; sections: LegalSection[]; path: string }) {
  const isAuthed = !!(await auth())?.user;
  const t = await getT();
  return (
    <>
      <PublicBar>
        <PublicActions isAuthed={isAuthed} />
      </PublicBar>
      <main id="conteudo">
        <Page width="narrow">
          <PageHead eyebrow={`${t({ pt: "Atualizado em", en: "Last updated", es: "Actualizado el", zh: "更新于" })} ${updated}`} title={title} lead={lead} />
          <div className="lic-sec">
            {sections.map((s) => (
              <Panel key={s.title} className="lic-card">
                <h2 className="k-h3">{s.title}</h2>
                {s.body}
              </Panel>
            ))}
          </div>
        </Page>
      </main>
      <SiteFooter isAuthed={isAuthed} current={path} />
    </>
  );
}
