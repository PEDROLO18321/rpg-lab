import { Check } from "lucide-react";
import { Badge, ButtonLink, Button, Note, Panel } from "@/components/kit";
import { getT } from "@/lib/i18n/server";
import { PURCHASE_OPEN, SLOT_PACKS } from "@/lib/billing/packs";
import "./plans.css";

// Os preços vêm de lib/billing/packs.ts. O limite já vale (lib/access/quota.ts);
// a compra ainda não abriu. O que se vende é espaço para personagem, nunca
// conteúdo de jogo: Call of Cthulhu e Cyberpunk RED não entram nos pacotes.

type Face = [points: string, opacity: number];

/** Um dado por plano, com mais faces a cada degrau: d4, d8 e d20. */
const D4: Face[] = [["32,5 5,47 37,59", 0.34], ["32,5 37,59 59,43", 0.14]];
const D8: Face[] = [
  ["32,3 6,29 27,38", 0.38], ["32,3 27,38 58,30", 0.22],
  ["32,61 6,29 27,38", 0.16], ["32,61 27,38 58,30", 0.08],
];
const D20: Face[] = [
  ["32,16 46.5,41 17.5,41", 0.42],
  ["32,3 32,16 57,17.5", 0.2], ["32,3 32,16 7,17.5", 0.3],
  ["32,16 46.5,41 57,17.5", 0.24], ["32,16 17.5,41 7,17.5", 0.34],
  ["46.5,41 57,17.5 57,46.5", 0.12], ["17.5,41 7,17.5 7,46.5", 0.2],
  ["46.5,41 17.5,41 32,61", 0.16], ["46.5,41 57,46.5 32,61", 0.06], ["17.5,41 7,46.5 32,61", 0.1],
];

type T = Awaited<ReturnType<typeof getT>>;

const brl = (cents: number, lang: string) => (cents / 100).toFixed(2).replace(".", lang === "en" || lang === "zh" ? "." : ",");

const plans = (t: T) => {
  const [pack5, unlimited] = SLOT_PACKS;
  return [
    { id: "free", name: t({ pt: "Aventureiro", en: "Adventurer", es: "Aventurero", zh: "冒险者" }), die: D4, pitch: t({ pt: "Para criar e jogar.", en: "To create and play.", es: "Para crear y jugar.", zh: "用来创建角色、开团。" }), price: "0", slots: "1", unit: t({ pt: "personagem em cada sistema", en: "character in every system", es: "personaje en cada sistema", zh: "个角色（每个系统）" }) },
    { id: pack5.id, name: t({ pt: "Prata", en: "Silver", es: "Plata", zh: "白银" }), die: D8, pitch: t({ pt: "Para quem joga em várias mesas.", en: "For players in several campaigns.", es: "Para quienes juegan en varias campañas.", zh: "适合同时参加多个战役的玩家。" }), price: brl(pack5.priceBRL, t.lang), slots: `+${pack5.slots}`, unit: t({ pt: "espaços, para usar onde quiser", en: "slots, to use wherever you like", es: "espacios, para usar donde quieras", zh: "个角色位，随意使用" }) },
    { id: unlimited.id, name: t({ pt: "Ouro", en: "Gold", es: "Oro", zh: "黄金" }), die: D20, pitch: t({ pt: "Para quem coleciona personagens.", en: "For character collectors.", es: "Para quienes coleccionan personajes.", zh: "适合收集角色的玩家。" }), price: brl(unlimited.priceBRL, t.lang), slots: t({ pt: "Sem limite", en: "Unlimited", es: "Sin límite", zh: "无限" }), unit: t({ pt: "de personagens", en: "characters", es: "de personajes", zh: "角色数量" }) },
  ];
};

const included = (t: T) => [
  t({ pt: "Contas automáticas", en: "Automatic calculations", es: "Cálculos automáticos", zh: "自动计算" }), t({ pt: "Dados 3D", en: "3D dice", es: "Dados 3D", zh: "3D 骰子" }), t({ pt: "Mesas do mestre, sem limite", en: "Unlimited GM campaigns", es: "Campañas del DJ sin límite", zh: "GM 战役不限数量" }),
  t({ pt: "Fichas em PDF e JSON", en: "Sheets as PDF and JSON", es: "Fichas en PDF y JSON", zh: "角色卡导出 PDF 和 JSON" }), t({ pt: "Oráculo com a sua chave de IA", en: "Oracle with your own AI key", es: "Oráculo con tu propia clave de IA", zh: "神谕（使用你自己的 AI 密钥）" }),
];

function PlanDie({ faces }: { faces: Face[] }) {
  return (
    <svg className="pl-die" viewBox="0 0 64 64" aria-hidden>
      {faces.map(([points, opacity]) => <polygon key={points} points={points} fillOpacity={opacity} />)}
    </svg>
  );
}

export async function Plans({ isAuthed }: { isAuthed: boolean }) {
  const t = await getT();
  return (
    <div className="pl">
      <div className="pl-grid">
        {plans(t).map((p) => {
          const featured = p.id === "unlimited";
          return (
            <Panel key={p.id} as="article" className={`pl-card${featured ? " pl-card--featured" : ""}`}>
              <div className="pl-card__head">
                <PlanDie faces={p.die} />
                <div>
                  {featured && <Badge tone="accent">{t({ pt: "Melhor custo", en: "Best value", es: "Mejor precio", zh: "最划算" })}</Badge>}
                  <h3 className="k-h2">{p.name}</h3>
                  <p className="k-small">{p.pitch}</p>
                </div>
              </div>
              <p className="pl-price">
                <span>R$</span><b className="k-num">{p.price}</b>{p.price !== "0" && <span>{t({ pt: "uma vez", en: "once", es: "una vez", zh: "一次性" })}</span>}
              </p>
              <p className="pl-quota">
                <b className="k-num">{p.slots}</b>
                <span>{p.unit}</span>
              </p>
              {p.price === "0"
                ? <ButtonLink href={isAuthed ? "/dashboard" : "/register"} variant="primary" size="lg" block>{isAuthed ? t({ pt: "Abrir o Salão", en: "Open the Hall", es: "Abrir el Salón", zh: "打开大厅" }) : t({ pt: "Começar de graça", en: "Start for free", es: "Empezar gratis", zh: "免费开始" })}</ButtonLink>
                : !PURCHASE_OPEN && <Button variant="secondary" size="lg" block disabled>{t({ pt: "Em breve", en: "Coming soon", es: "Próximamente", zh: "即将推出" })}</Button>}
            </Panel>
          );
        })}
      </div>

      <Panel title={t({ pt: "Em todos os planos", en: "In every plan", es: "En todos los planes", zh: "所有套餐均包含" })} pad="normal">
        <ul className="pl-incl">
          {included(t).map((item) => <li key={item}><Check aria-hidden />{item}</li>)}
        </ul>
      </Panel>

      <Panel title={t({ pt: "Como funciona", en: "How it works", es: "Cómo funciona", zh: "说明" })} pad="normal">
        <ul className="pl-incl pl-rules">
          <li><Check aria-hidden />{t({ pt: "Pagamento único. O espaço é seu para sempre: sem assinatura, sem renovação.", en: "One-off payment. The slots are yours for good: no subscription, no renewal.", es: "Pago único. El espacio es tuyo para siempre: sin suscripción ni renovación.", zh: "一次性付款，角色位永久归你：无需订阅，无需续费。" })}</li>
          <li><Check aria-hidden />{t({ pt: "Os espaços valem em 5ª Edição (SRD), Fantasia Épica e Ordem Paranormal, divididos como você quiser.", en: "Slots apply to 5th Edition (SRD), Epic Fantasy and Ordem Paranormal, shared however you like.", es: "Los espacios valen en 5.ª Edición (SRD), Fantasía Épica y Ordem Paranormal, repartidos como quieras.", zh: "角色位适用于第五版（SRD）、史诗奇幻和 Ordem Paranormal，可自由分配。" })}</li>
          <li><Check aria-hidden />{t({ pt: "Call of Cthulhu e Cyberpunk RED são conteúdo de fã: continuam grátis, com 1 personagem por conta, e não entram nos pacotes.", en: "Call of Cthulhu and Cyberpunk RED are fan content: they stay free, with 1 character per account, and aren't part of the packs.", es: "Call of Cthulhu y Cyberpunk RED son contenido de fans: siguen gratis, con 1 personaje por cuenta, y no entran en los paquetes.", zh: "克苏鲁的呼唤和赛博朋克 RED 属于同人内容：保持免费，每个账户 1 个角色，不包含在角色位套餐中。" })}</li>
          <li><Check aria-hidden />{t({ pt: "Mudou de ideia? Em até 7 dias da compra, devolvemos o valor inteiro.", en: "Changed your mind? Within 7 days of purchase, we refund the full amount.", es: "¿Cambiaste de idea? Hasta 7 días después de la compra, devolvemos el importe completo.", zh: "改变主意了？购买后 7 天内可全额退款。" })}</li>
          <li><Check aria-hidden />{t({ pt: "Quem já tinha mais personagens não perde nenhum.", en: "If you already had more characters, you keep them all.", es: "Si ya tenías más personajes, no pierdes ninguno.", zh: "已有的角色超过上限也不会丢失。" })}</li>
        </ul>
      </Panel>

      {!PURCHASE_OPEN && (
        <Note>
          {t({
            pt: "A compra de espaços abre em breve. Até lá, cada conta tem 1 personagem grátis por sistema.",
            en: "Slot purchases open soon. Until then, each account has 1 free character per system.",
            es: "La compra de espacios abre pronto. Hasta entonces, cada cuenta tiene 1 personaje gratis por sistema.",
            zh: "角色位购买即将开放。在此之前，每个账户在每个系统可免费拥有 1 个角色。",
          })}
        </Note>
      )}
    </div>
  );
}
