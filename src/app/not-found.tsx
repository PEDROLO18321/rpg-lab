import { auth } from "@/lib/auth";
import { ButtonLink, Panel } from "@/components/kit";
import { BrandLink } from "@/components/ui/BrandMark";
import { getT } from "@/lib/i18n/server";
import "./status-pages.css";

export default async function NotFound() {
  const isAuthed = !!(await auth())?.user;
  const t = await getT();
  return (
    <main id="conteudo" className="st">
      <BrandLink />
      <Panel tone="ring" pad="none" className="st__card">
        <span className="st__die" aria-hidden>
          <svg viewBox="0 0 24 24"><path d="M12 1.5 21.5 7v10L12 22.5 2.5 17V7z" /></svg>
          <b className="k-num">404</b>
        </span>
        <span className="k-eyebrow">{t({ pt: "Página não encontrada", en: "Page not found", es: "Página no encontrada", zh: "页面不存在" })}</span>
        <h1 className="st__title">{t({ pt: "Esta sala não está no mapa", en: "This room isn't on the map", es: "Esta sala no está en el mapa", zh: "这个房间不在地图上" })}</h1>
        <p className="k-lead">{t({ pt: "O endereço pode ter mudado, ou nunca ter existido. Volte ao início ou siga para o Salão.", en: "The address may have changed, or never existed. Head back home or go to the Hall.", es: "La dirección puede haber cambiado o nunca haber existido. Vuelve al inicio o ve al Salón.", zh: "这个地址可能已经变更，或者从未存在。返回首页，或前往大厅。" })}</p>
        <div className="k-row" style={{ justifyContent: "center" }}>
          {/* Quem não entrou cairia no login ao tocar em "Abrir o Salão": o botão principal vira o início. */}
          {isAuthed ? (
            <>
              <ButtonLink href="/dashboard" variant="brand" size="lg">{t({ pt: "Abrir o Salão", en: "Open the Hall", es: "Abrir el Salón", zh: "打开大厅" })}</ButtonLink>
              <ButtonLink href="/" variant="secondary" size="lg">{t({ pt: "Voltar ao início", en: "Back to home", es: "Volver al inicio", zh: "返回首页" })}</ButtonLink>
            </>
          ) : (
            <>
              <ButtonLink href="/" variant="brand" size="lg">{t({ pt: "Voltar ao início", en: "Back to home", es: "Volver al inicio", zh: "返回首页" })}</ButtonLink>
              <ButtonLink href="/login" variant="secondary" size="lg">{t({ pt: "Entrar", en: "Sign in", es: "Iniciar sesión", zh: "登录" })}</ButtonLink>
            </>
          )}
        </div>
      </Panel>
    </main>
  );
}
