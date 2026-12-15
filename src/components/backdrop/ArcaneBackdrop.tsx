"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { usePathname } from "next/navigation";
import { PLAY_THEME, type PlaySystem } from "@/components/play/theme";
import { usePerformanceTier, type PerfTier } from "@/components/three/usePerformanceTier";
import "./backdrop.css";

// Fundo de todas as telas, em cinco camadas fixas atrás do conteúdo:
//   1. aurora: manchas de cor em degradê suave que derivam devagar;
//   2. céu: estrelas que cintilam, constelações perto do cursor e estrelas cadentes;
//   3. círculo arcano: anéis de runas girando em sentidos opostos;
//   4. grade de horizonte em perspectiva, que liga o fantástico ao sci-fi;
//   5. vinheta + granulado, que dão profundidade e escondem o banding do gradiente.
// Dentro de um sistema, a aurora e as estrelas ganham a cor dele (--tint).

const SYSTEMS = ["dnd", "tormenta", "cthulhu", "ordem", "starwars", "cyberpunk"] as const;

function detectSystem(pathname: string): PlaySystem | null {
  const m = pathname.match(/^\/(?:dashboard|system)\/(dnd|tormenta|cthulhu|ordem|starwars|cyberpunk)(\/|$)/);
  return m && (SYSTEMS as readonly string[]).includes(m[1]) ? (m[1] as PlaySystem) : null;
}

const RUNES = "ᚠᚢᚦᚨᚱᚲᚷᚹᚺᚾᛁᛃᛇᛈᛉᛊᛏᛒᛖᛗᛚᛜᛞᛟ";

export function ArcaneBackdrop() {
  const pathname = usePathname();
  const tier = usePerformanceTier();
  const system = detectSystem(pathname);
  const tint = system ? PLAY_THEME[system].accent : "#b388ff";

  const style = { "--tint": tint } as CSSProperties;

  return (
    <div className="arcane-backdrop no-print" aria-hidden style={style} data-tier={tier ?? "off"}>
      <div className="ab-aurora">
        <span className="ab-blob ab-blob--a" />
        <span className="ab-blob ab-blob--b" />
        <span className="ab-blob ab-blob--c" />
        <span className="ab-blob ab-blob--d" />
      </div>
      {tier && tier !== "off" && <Starfield tier={tier} tint={tint} followCursor={!pathname.startsWith("/system/")} />}
      <MagicCircle />
      <div className="ab-horizon" />
      <div className="ab-vignette" />
      <div className="ab-grain" />
    </div>
  );
}

// ── Círculo arcano ───────────────────────────────────────────────────────────
function MagicCircle() {
  const ring = (r: number) => `M 300,300 m -${r},0 a ${r},${r} 0 1,1 ${r * 2},0 a ${r},${r} 0 1,1 -${r * 2},0`;
  const runeLine = (RUNES + " · ").repeat(3);
  const gradient = (id: string) => (
    <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stopColor="#ff4fa3" />
      <stop offset="50%" style={{ stopColor: "var(--tint)" }} />
      <stop offset="100%" stopColor="#3ee6ff" />
    </linearGradient>
  );
  return (
    <>
      <svg className="ab-circle" viewBox="0 0 600 600" stroke="url(#ab-stroke-o)" fill="none">
        <defs><path id="ab-ring-outer" d={ring(262)} />{gradient("ab-stroke-o")}</defs>
        <circle cx="300" cy="300" r="290" strokeWidth="1" />
        <circle cx="300" cy="300" r="280" strokeWidth="0.6" strokeDasharray="2 8" />
        <text fontSize="17" fill="url(#ab-stroke-o)" stroke="none" letterSpacing="5">
          <textPath href="#ab-ring-outer">{runeLine}</textPath>
        </text>
        <circle cx="300" cy="300" r="240" strokeWidth="0.8" />
      </svg>
      <svg className="ab-circle ab-circle--rev" viewBox="0 0 600 600" stroke="url(#ab-stroke-i)" fill="none">
        <defs><path id="ab-ring-inner" d={ring(176)} />{gradient("ab-stroke-i")}</defs>
        <circle cx="300" cy="300" r="196" strokeWidth="0.6" strokeDasharray="14 6 2 6" />
        <text fontSize="14" fill="url(#ab-stroke-i)" stroke="none" letterSpacing="8">
          <textPath href="#ab-ring-inner">{runeLine}</textPath>
        </text>
        {/* Hexagrama e d20 no centro: o "selo" que une todos os sistemas. */}
        <g className="ab-circle__seal">
          <polygon points="300,140 438.6,380 161.4,380" strokeWidth="0.8" />
          <polygon points="300,460 161.4,220 438.6,220" strokeWidth="0.8" />
          <polygon points="300,200 386.6,250 386.6,350 300,400 213.4,350 213.4,250" strokeWidth="1" />
          <path d="M300,200 L340,300 L260,300 Z M300,400 L340,300 M300,400 L260,300 M386.6,250 L340,300 M213.4,250 L260,300 M386.6,350 L340,300 M213.4,350 L260,300" strokeWidth="0.7" />
        </g>
      </svg>
    </>
  );
}

// ── Céu estrelado ────────────────────────────────────────────────────────────
interface Star { x: number; y: number; z: number; r: number; tw: number; ph: number; hue: string }
interface Meteor { x: number; y: number; vx: number; vy: number; life: number }

const STAR_HUES = ["#ffffff", "#dcc8ff", "#ffd1ea", "#c8f6ff", "#fff0c8"];

/** Sem `followCursor` (guias de sistema, que são páginas de leitura), o céu ignora o mouse. */
function Starfield({ tier, tint, followCursor }: { tier: PerfTier; tint: string; followCursor: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const tintRef = useRef(tint);
  useEffect(() => { tintRef.current = tint; }, [tint]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, tier === "high" ? 1.5 : 1);
    const count = tier === "high" ? 240 : 120;
    let w = 0, h = 0;
    let stars: Star[] = [];
    const meteors: Meteor[] = [];
    const mouse = { x: -9999, y: -9999, px: 0, py: 0 };
    let raf = 0;
    let last = performance.now();
    let nextMeteor = last + 2500;

    const resize = () => {
      w = window.innerWidth; h = window.innerHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      canvas.style.width = `${w}px`; canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        z: 0.2 + Math.random() * 0.8,
        r: 0.4 + Math.random() * 1.3,
        tw: 0.6 + Math.random() * 2.2,
        ph: Math.random() * Math.PI * 2,
        hue: STAR_HUES[Math.floor(Math.random() * STAR_HUES.length)],
      }));
    };

    const onMove = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const onLeave = () => { mouse.x = -9999; mouse.y = -9999; };

    const frame = (now: number) => {
      // 30 quadros por segundo bastam para cintilar e poupam o resto da página.
      if (now - last < 30) { raf = requestAnimationFrame(frame); return; }
      const dt = Math.min(now - last, 64) / 1000;
      last = now;
      ctx.clearRect(0, 0, w, h);

      // Paralaxe suave: o céu segue o cursor de longe.
      const tx = mouse.x > -1 ? (mouse.x / w - 0.5) * -18 : 0;
      const ty = mouse.y > -1 ? (mouse.y / h - 0.5) * -12 : 0;
      mouse.px += (tx - mouse.px) * 0.04;
      mouse.py += (ty - mouse.py) * 0.04;

      const t = now / 1000;
      const near: { x: number; y: number }[] = [];
      for (const s of stars) {
        s.y -= s.z * 4 * dt; // deriva lenta para cima
        if (s.y < -4) { s.y = h + 4; s.x = Math.random() * w; }
        const x = s.x + mouse.px * s.z;
        const y = s.y + mouse.py * s.z;
        const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.tw + s.ph));
        ctx.globalAlpha = a * s.z;
        ctx.fillStyle = s.hue;
        ctx.beginPath();
        ctx.arc(x, y, s.r * s.z + 0.2, 0, Math.PI * 2);
        ctx.fill();
        if (s.r > 1.45 && a > 0.85) {
          // Estrelas grandes ganham um brilho em cruz no pico da cintilação.
          ctx.globalAlpha = (a - 0.85) * 3 * s.z;
          ctx.fillRect(x - s.r * 4, y - 0.3, s.r * 8, 0.6);
          ctx.fillRect(x - 0.3, y - s.r * 4, 0.6, s.r * 8);
        }
        const dx = x - mouse.x, dy = y - mouse.y;
        if (dx * dx + dy * dy < 170 * 170) near.push({ x, y });
      }

      // Constelação: perto do cursor, as estrelas se ligam por fios de luz.
      if (near.length > 1) {
        ctx.strokeStyle = tintRef.current;
        ctx.lineWidth = 0.6;
        for (let i = 0; i < near.length; i++) {
          for (let j = i + 1; j < near.length; j++) {
            const dx = near[i].x - near[j].x, dy = near[i].y - near[j].y;
            const d2 = dx * dx + dy * dy;
            if (d2 < 95 * 95) {
              ctx.globalAlpha = 0.5 * (1 - d2 / (95 * 95));
              ctx.beginPath();
              ctx.moveTo(near[i].x, near[i].y);
              ctx.lineTo(near[j].x, near[j].y);
              ctx.stroke();
            }
          }
        }
      }

      // Estrela cadente a cada poucos segundos.
      if (now > nextMeteor) {
        nextMeteor = now + 3500 + Math.random() * 6000;
        const fromLeft = Math.random() < 0.5;
        meteors.push({
          x: fromLeft ? Math.random() * w * 0.5 : w * 0.5 + Math.random() * w * 0.5,
          y: Math.random() * h * 0.35,
          vx: (fromLeft ? 1 : -1) * (520 + Math.random() * 280),
          vy: 220 + Math.random() * 120,
          life: 1,
        });
      }
      for (let i = meteors.length - 1; i >= 0; i--) {
        const m = meteors[i];
        m.x += m.vx * dt; m.y += m.vy * dt; m.life -= dt * 1.1;
        if (m.life <= 0) { meteors.splice(i, 1); continue; }
        const g = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 0.22, m.y - m.vy * 0.22);
        g.addColorStop(0, "rgba(255,255,255,0.95)");
        g.addColorStop(0.3, tintRef.current);
        g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.globalAlpha = m.life;
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(m.x, m.y);
        ctx.lineTo(m.x - m.vx * 0.22, m.y - m.vy * 0.22);
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) { last = performance.now(); raf = requestAnimationFrame(frame); }
    };

    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    if (followCursor) window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [tier, followCursor]);

  return <canvas ref={ref} className="ab-stars" />;
}
