import { Badge, ButtonLink, Panel } from "@/components/kit";
import { ALL_SYSTEMS } from "@/components/play/theme";
import { systemName } from "@/components/ui/systemArt";
import { PAID_SYSTEMS, type Quota } from "@/lib/access/quota";
import type { Feature } from "@/lib/access/features";
import { getT } from "@/lib/i18n/server";

/** Quantos personagens a conta tem e pode ter em cada sistema liberado. */
export async function SlotsPanel({ quota, allowed }: { quota: Quota; allowed: Feature[] }) {
  const t = await getT();
  const systems = ALL_SYSTEMS.filter((s) => allowed.includes(s));
  return (
    <Panel
      title={t({ pt: "Espaços de personagem", en: "Character slots", es: "Espacios de personaje", zh: "角色位" })}
      actions={!quota.unlimited && <ButtonLink href="/planos" variant="ghost" size="sm">{t({ pt: "Ver planos", en: "See plans", es: "Ver planes", zh: "查看方案" })}</ButtonLink>}
    >
      <p className="k-small">
        {quota.unlimited
          ? t({ pt: "Conta principal: sem limite de personagens.", en: "Main account: no character limit.", es: "Cuenta principal: sin límite de personajes.", zh: "主账户：角色数量不限。" })
          : t({
              pt: `1 grátis em cada sistema. Espaços extras: ${quota.extra.used} de ${quota.extra.total} em uso (valem em 5ª Edição, Fantasia Épica e Ordem).`,
              en: `1 free in each system. Extra slots: ${quota.extra.used} of ${quota.extra.total} in use (they apply to 5th Edition, Epic Fantasy and Ordem).`,
              es: `1 gratis en cada sistema. Espacios extra: ${quota.extra.used} de ${quota.extra.total} en uso (valen en 5.ª Edición, Fantasía Épica y Ordem).`,
              zh: `每个系统免费 1 个。额外角色位：已用 ${quota.extra.used} / 共 ${quota.extra.total}（适用于第五版、史诗奇幻和 Ordem）。`,
            })}
      </p>
      <ul className="ct-list">
        {systems.map((s) => {
          const q = quota.systems[s];
          return (
            <li key={s} className="ct-row">
              <div className="ct-row__main">
                <b>{systemName(s, t.lang)}</b>
                <span className="k-small">
                  {q.limit === null
                    ? t({ pt: `${q.used} criados`, en: `${q.used} created`, es: `${q.used} creados`, zh: `已创建 ${q.used} 个` })
                    : t({ pt: `${q.used} de ${q.limit} em uso`, en: `${q.used} of ${q.limit} in use`, es: `${q.used} de ${q.limit} en uso`, zh: `已用 ${q.used} / 共 ${q.limit}` })}
                  {!quota.unlimited && !PAID_SYSTEMS.has(s) && t({ pt: " · limite fixo", en: " · fixed limit", es: " · límite fijo", zh: " · 固定上限" })}
                </span>
              </div>
              {q.canCreate
                ? <Badge tone="good">{t({ pt: "Livre", en: "Available", es: "Disponible", zh: "可用" })}</Badge>
                : <Badge>{t({ pt: "Cheio", en: "Full", es: "Lleno", zh: "已满" })}</Badge>}
            </li>
          );
        })}
      </ul>
    </Panel>
  );
}
