"use client";

import { useEffect, useMemo, useRef, type RefObject } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PlaySystem } from "@/components/play/theme";
import { HERO_ROLL_MS } from "./diceConstants";
import { makeDie, makeNumberTexture, type DieKind } from "./numberedDice";

/**
 * Dado da vitrine: metal, esmalte e números gravados, na cor de cada sistema.
 * Cai sempre na face do valor sorteado. Carregue via next/dynamic { ssr: false }.
 */

const SKIN: Record<PlaySystem, { metal: string; enamel: string }> = {
  dnd: { metal: "#f2bf55", enamel: "#0e1a3d" },
  tormenta: { metal: "#f3c79a", enamel: "#7d0c12" },
  ordem: { metal: "#e9edf5", enamel: "#0b0b12" },
  starwars: { metal: "#b4d9ff", enamel: "#0b2f5c" },
  cthulhu: { metal: "#c9cf86", enamel: "#12351f" },
  cyberpunk: { metal: "#dba6ff", enamel: "#3a0d6b" },
};

/** Estúdio de luz que o metal reflete: painéis claros num quarto escuro. */
function lightStudio({ gl, scene }: { gl: THREE.WebGLRenderer; scene: THREE.Scene }) {
  const studio = new THREE.Scene();
  studio.background = new THREE.Color("#4a4642");
  const panel = (x: number, y: number, z: number, w: number, h: number, color: string, power: number) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
    );
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    studio.add(m);
  };
  panel(0, 6, 2, 7, 4, "#ffffff", 5);
  panel(-6, 1, 3, 2, 6, "#fff0d8", 4);
  panel(6, 0, 2, 1.5, 6, "#cfe0ff", 3.5);
  panel(1, 1, 7, 3, 1.2, "#ffffff", 3);
  panel(0, -6, 1, 6, 2, "#8a7bff", 1.5);
  const pmrem = new THREE.PMREMGenerator(gl);
  scene.environment = pmrem.fromScene(studio, 0.03).texture;
  pmrem.dispose();
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3.2);
const X = new THREE.Vector3(1, 0, 0);
const Y = new THREE.Vector3(0, 1, 0);
const WHITE = new THREE.Color("#ffffff");

interface DieProps {
  kind: DieKind;
  value: number;
  rollId: number;
  system: PlaySystem;
  tilt: RefObject<{ x: number; y: number }>;
  at?: [number, number, number];
  scale?: number;
}

function Die({ kind, value, rollId, system, tilt, at, scale = 1 }: DieProps) {
  const group = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const metal = useRef<THREE.MeshStandardMaterial>(null);
  const ink = useRef<THREE.MeshStandardMaterial>(null);
  const glow = useRef<THREE.MeshBasicMaterial>(null);
  const plate = useRef<THREE.MeshBasicMaterial>(null);
  const enamel = useRef<THREE.MeshPhysicalMaterial>(null);

  const model = useMemo(() => makeDie(kind), [kind]);
  const texture = useMemo(
    () => makeNumberTexture(kind, getComputedStyle(document.documentElement).getPropertyValue("--font-cinzel") || "serif"),
    [kind],
  );
  useEffect(() => () => {
    model.frame.dispose(); model.enamel.dispose(); model.numbers.dispose(); texture.dispose();
  }, [model, texture]);

  const lit = useMemo(() => model.lit(value), [model, value]);
  useEffect(() => () => { lit.number.dispose(); lit.plate.dispose(); }, [lit]);

  const skin = useMemo(() => ({ metal: new THREE.Color(SKIN[system].metal), enamel: new THREE.Color(SKIN[system].enamel) }), [system]);
  // Começa girando: o dado entra em cena rolando até o valor.
  const anim = useRef({ rollId: -1, t: 0, from: new THREE.Quaternion().random(), axis: new THREE.Vector3(1, 1, 0), age: 0, flash: 1, sway: { x: 0, y: 0 } });
  const tmp = useMemo(() => ({ q: new THREE.Quaternion(), spin: new THREE.Quaternion() }), []);

  useFrame((state, delta) => {
    const g = group.current;
    const b = body.current;
    if (!g || !b) return;
    const a = anim.current;
    const dt = Math.min(delta, 0.05);
    const first = a.age === 0;

    if (a.rollId !== rollId) {
      a.rollId = rollId;
      a.t = 0;
      a.from.copy(b.quaternion);
      a.axis.set(-1 - Math.random(), Math.random() * 2 - 1, Math.random() - 0.5).normalize();
    }
    a.t = Math.min(1, a.t + (delta * 1000) / HERO_ROLL_MS);
    a.age += dt;

    // Voltas inteiras que se desfazem: sai de onde estava e para na face certa.
    const k = easeOut(a.t);
    tmp.spin.setFromAxisAngle(a.axis, Math.PI * 6 * (1 - k));
    b.quaternion.copy(tmp.q.copy(a.from).slerp(model.pose.get(value)!, k)).premultiply(tmp.spin);

    // Parado, balança devagar e se inclina para o ponteiro.
    const time = state.clock.elapsedTime;
    const follow = 1 - Math.pow(0.002, dt);
    a.sway.x += (tilt.current.y * 0.45 - a.sway.x) * follow;
    a.sway.y += (tilt.current.x * 0.45 - a.sway.y) * follow;
    g.quaternion.setFromAxisAngle(X, 0.1 + Math.sin(time * 0.9) * 0.05 + a.sway.x);
    g.quaternion.premultiply(tmp.spin.setFromAxisAngle(Y, -0.1 + Math.sin(time * 0.6) * 0.1 + a.sway.y));
    g.scale.setScalar(scale * easeOut(Math.min(1, a.age / 0.45)));

    const fade = first ? 1 : 1 - Math.pow(0.01, dt);
    metal.current?.color.lerp(skin.metal, fade);
    enamel.current?.color.lerp(skin.enamel, fade);
    if (ink.current) {
      ink.current.color.lerp(skin.metal, fade);
      ink.current.emissive.copy(ink.current.color);
    }
    // A face sorteada acende quando o dado assenta, com um clarão que acalma.
    a.flash = a.t < 0.9 ? 1 : Math.max(0, a.flash - dt * 1.4);
    const on = THREE.MathUtils.smoothstep(a.t, 0.8, 0.95);
    if (glow.current) {
      glow.current.color.copy(skin.metal).lerp(WHITE, 0.45 + a.flash * 0.55);
      glow.current.opacity = on;
    }
    if (plate.current) {
      plate.current.color.copy(skin.metal);
      plate.current.opacity = on * (0.1 + a.flash * 0.5);
    }
  });

  return (
    <group ref={group} position={at} scale={0.001}>
      <group ref={body}>
        <mesh geometry={model.frame}>
          <meshStandardMaterial ref={metal} metalness={1} roughness={0.2} envMapIntensity={1.15} />
        </mesh>
        <mesh geometry={model.enamel}>
          <meshPhysicalMaterial ref={enamel} metalness={0.25} roughness={0.35} clearcoat={1} clearcoatRoughness={0.08} envMapIntensity={0.7} />
        </mesh>
        <mesh geometry={model.numbers}>
          <meshStandardMaterial ref={ink} emissiveIntensity={0.28} metalness={0.9} roughness={0.3} alphaMap={texture} transparent depthWrite={false} />
        </mesh>
        <mesh geometry={lit.plate} renderOrder={1}>
          <meshBasicMaterial ref={plate} transparent opacity={0} depthWrite={false} polygonOffset polygonOffsetFactor={-1} blending={THREE.AdditiveBlending} />
        </mesh>
        <mesh geometry={lit.number} renderOrder={2}>
          <meshBasicMaterial ref={glow} alphaMap={texture} transparent opacity={0} depthWrite={false} polygonOffset polygonOffsetFactor={-2} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

export default function HeroDie({ die, value, rollId, system }: {
  /** Dado da rolagem: "d20", "d10" ou "d100" (dezena e unidade). */
  die: string;
  value: number;
  /** Muda a cada rolagem. */
  rollId: number;
  system: PlaySystem;
}) {
  const tilt = useRef({ x: 0, y: 0 });
  const common = { rollId, system, tilt };
  return (
    <div
      aria-hidden
      style={{ position: "absolute", inset: 0 }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        tilt.current = { x: ((e.clientX - r.left) / r.width) * 2 - 1, y: ((e.clientY - r.top) / r.height) * 2 - 1 };
      }}
      onPointerLeave={() => { tilt.current = { x: 0, y: 0 }; }}
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 6], fov: 22 }}
        gl={{ antialias: true, alpha: true }}
        onCreated={lightStudio}
      >
        <directionalLight position={[2, 4, 5]} intensity={1.6} />
        {die === "d100" ? (
          <>
            <Die key="tens" kind="tens" value={Math.floor(value / 10) % 10} at={[-0.47, 0.34, 0]} scale={0.6} {...common} />
            <Die key="units" kind="units" value={value % 10} at={[0.47, -0.4, 0]} scale={0.6} {...common} />
          </>
        ) : die === "d10" ? (
          <Die key="d10" kind="d10" value={value % 10} {...common} />
        ) : (
          <Die key="d20" kind="d20" value={value} {...common} />
        )}
      </Canvas>
    </div>
  );
}
