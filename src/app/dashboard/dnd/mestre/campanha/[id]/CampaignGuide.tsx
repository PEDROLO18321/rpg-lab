"use client";

import { useState } from "react";
import { BookText } from "lucide-react";
import { Chip } from "@/components/kit";
import { RULES_REFERENCE } from "@/lib/dnd/rulesReference";
import { Fold, ToolHead } from "../../mesa-ui";

export function CampaignGuide() {
  const [open, setOpen] = useState<string | null>(RULES_REFERENCE[0].id);

  // Atalho: abre a seção e leva a tela até ela, já que as outras ficam fechadas.
  function goTo(id: string) {
    setOpen(id);
    requestAnimationFrame(() => document.getElementById(`regra-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  return (
    <div className="mz-tool">
      <ToolHead icon={<BookText />} title="Guia de regras" lead="Consulta rápida do SRD 5.1 para resolver dúvidas sem parar a sessão." />

      <nav aria-label="Seções do guia" className="k-row">
        {RULES_REFERENCE.map((s) => (
          <Chip key={s.id} on={open === s.id} onClick={() => goTo(s.id)}>{s.title}</Chip>
        ))}
      </nav>

      <div className="mz-folds">
        {RULES_REFERENCE.map((s) => (
          <section key={s.id} id={`regra-${s.id}`} className="mz-anchor">
            <Fold open={open === s.id} onToggle={() => setOpen(open === s.id ? null : s.id)} title={s.title} sub={s.note}>
              <div className="k-stack">
                {s.blocks.map((b, bi) => (
                  <div key={bi} className="k-stack">
                    {b.heading && <h3 className="k-eyebrow">{b.heading}</h3>}
                    {b.intro && <p className="k-text mz-intro">{b.intro}</p>}
                    <dl className="mz-kv">
                      {b.rows.map((r, ri) => (
                        <div key={ri} className="mz-kv__row">
                          <dt>{r.term}</dt>
                          <dd>{r.text}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            </Fold>
          </section>
        ))}
      </div>
    </div>
  );
}
