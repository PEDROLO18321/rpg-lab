import Link from "next/link";
import { Map as MapIcon, Sparkles } from "lucide-react";
import type { Feature } from "@/lib/access/features";
import { Section } from "./Section";

/** Bloco "Ferramentas" do Salão e da base de cada sistema: só o que a conta pode usar. */
export function ToolLinks({ allowed }: { allowed: Feature[] }) {
  const map = allowed.includes("mapa");
  const oracle = allowed.includes("oraculo");
  if (!map && !oracle) return null;
  return (
    <Section title="Ferramentas">
      <ul className="ds-lines">
        {map && <li><Link href="/dashboard/mapa"><MapIcon aria-hidden /><span><b>Mapa tático</b><small>Tabuleiro para a cena de combate</small></span></Link></li>}
        {oracle && <li><Link href="/dashboard/ia"><Sparkles aria-hidden /><span><b>Oráculo</b><small>Ideias e aventuras com IA</small></span></Link></li>}
      </ul>
    </Section>
  );
}
