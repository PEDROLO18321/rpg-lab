"use client";

// Moldura dos fundos animados: ajusta o tamanho, marca o ritmo, acompanha o mouse e
// respeita quem prefere a tela parada. O desenho fica por conta da cena.
import { useEffect, useRef, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import "./backdrop.css";

export interface Scene {
  resize(w: number, h: number): void;
  /** Mouse, de -1 a 1 em cada eixo. */
  point(x: number, y: number): void;
  step(dt: number): void;
  draw(): void;
}

const KEY = "rpglab:fundo-animado";
const CHANGED = "rpglab:fundo-animado-mudou";
/** Trinta quadros por segundo bastam para o fundo e poupam a bateria. */
const FRAME = 1000 / 30;

let fast: boolean | undefined;
/** Sem placa de vídeo, o processador desenharia tudo sozinho e a página arrastaria. */
function hasFastGraphics() {
  if (fast === undefined) {
    const gl = document.createElement("canvas").getContext("webgl2");
    const info = gl?.getExtension("WEBGL_debug_renderer_info");
    const name = gl ? String(gl.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : gl.RENDERER)) : "";
    fast = !!gl && !/swiftshader|llvmpipe|software|basic render/i.test(name);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  return fast;
}

/** A escolha da pessoa vale mais; sem ela, anima só onde fica leve e onde o sistema não pede menos movimento. */
function readPlaying() {
  const saved = localStorage.getItem(KEY);
  return saved ? saved === "on" : !matchMedia("(prefers-reduced-motion: reduce)").matches && hasFastGraphics();
}
function subscribe(update: () => void) {
  window.addEventListener(CHANGED, update);
  return () => window.removeEventListener(CHANGED, update);
}

/** `make` precisa ser estável entre desenhos: função solta do módulo ou memorizada. */
export function LiveBackdrop({ make, className, toggle = false }: { make: (canvas: HTMLCanvasElement) => Scene; className: string; toggle?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const playing = useSyncExternalStore(subscribe, readPlaying, () => true);

  useEffect(() => {
    const el = canvas.current!;
    let scene = make(el);
    let frame = 0, last = 0;

    const fit = () => { scene.resize(el.clientWidth, el.clientHeight); scene.draw(); };
    const size = new ResizeObserver(fit);
    size.observe(el);
    fit();
    const point = (e: PointerEvent) => { if (e.pointerType === "mouse") scene.point((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1); };
    window.addEventListener("pointermove", point, { passive: true });
    // O navegador pode tomar a placa de vídeo de volta (notebook que dormiu, por exemplo).
    const lost = (e: Event) => e.preventDefault();
    const restored = () => { scene = make(el); fit(); };
    el.addEventListener("webglcontextlost", lost);
    el.addEventListener("webglcontextrestored", restored);

    function loop(now: number) {
      frame = requestAnimationFrame(loop);
      const gone = now - last;
      if (gone < FRAME - 2) return;
      last = now;
      // Volta de aba escondida não pode dar um salto na cena.
      scene.step(Math.min(gone, 60) / 1000);
      scene.draw();
    }
    if (playing) frame = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      window.removeEventListener("pointermove", point);
      el.removeEventListener("webglcontextlost", lost);
      el.removeEventListener("webglcontextrestored", restored);
    };
  }, [make, playing]);

  // O navegador só aceita uns dezesseis desenhos na placa de uma vez: devolve o daqui ao sair.
  useEffect(() => {
    const el = canvas.current!;
    return () => { setTimeout(() => { if (!el.isConnected) (el.getContext("webgl2") as WebGL2RenderingContext | null)?.getExtension("WEBGL_lose_context")?.loseContext(); }); };
  }, []);

  function flip() {
    localStorage.setItem(KEY, playing ? "off" : "on");
    window.dispatchEvent(new Event(CHANGED));
  }

  const label = playing ? "Pausar a animação do fundo" : "Animar o fundo";
  return (
    <>
      <div className={`live-backdrop no-print ${className}`} aria-hidden><canvas ref={canvas} /></div>
      {toggle && <button type="button" className="live-toggle no-print" aria-label={label} title={label} onClick={flip}>{playing ? <Pause aria-hidden /> : <Play aria-hidden />}</button>}
    </>
  );
}
