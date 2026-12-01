"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { PlaySystem } from "@/components/play/theme";
import type { PerfTier } from "./usePerformanceTier";

// Fundo do guia de cada sistema: peças 3D flutuando devagar (dados em D&D,
// cristais rubros em Tormenta, nós e olhos em Cthulhu, sigilos em Ordem,
// planetas em Star Wars, blocos de dados em Cyberpunk). O conjunto inclina
// seguindo o mouse, as peças fogem do cursor e acompanham a rolagem em
// profundidade, mais devagar que o texto.

type Kind = "ico" | "oct" | "tet" | "box" | "dodeca" | "knot" | "ring" | "shard" | "planet" | "eye";

const SPEC: Record<PlaySystem, { kinds: Kind[]; colors: string[] }> = {
  dnd:       { kinds: ["ico", "ico", "oct", "tet", "box", "dodeca"], colors: ["#e8b84b", "#c9941f", "#f5d07a"] },
  tormenta:  { kinds: ["shard", "shard", "shard", "oct", "tet"],      colors: ["#e03030", "#c0191a", "#ff6b5b"] },
  cthulhu:   { kinds: ["knot", "eye", "dodeca", "ico", "knot"],       colors: ["#a3b86c", "#7d9c3e", "#c6d89a"] },
  ordem:     { kinds: ["ring", "ring", "oct", "tet", "box"],          colors: ["#ffffff", "#dfe6f2", "#b9c4d8"] },
  starwars:  { kinds: ["planet", "planet", "tet", "oct", "ico"],      colors: ["#8fc4f5", "#5d9ed6", "#ff6b6b"] },
  cyberpunk: { kinds: ["box", "box", "ico", "oct", "ring"],           colors: ["#c084fc", "#a855f7", "#e879f9", "#22d3ee"] },
};

function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeGeometry(kind: Kind): THREE.BufferGeometry {
  switch (kind) {
    case "ico": return new THREE.IcosahedronGeometry(1, 0);
    case "oct": return new THREE.OctahedronGeometry(1, 0);
    case "tet": return new THREE.TetrahedronGeometry(1.15, 0);
    case "box": return new THREE.BoxGeometry(1.3, 1.3, 1.3);
    case "dodeca": return new THREE.DodecahedronGeometry(1, 0);
    case "knot": return new THREE.TorusKnotGeometry(0.75, 0.16, 56, 5, 2, 3);
    case "ring": return new THREE.TorusGeometry(1.1, 0.05, 6, 48);
    case "shard": return new THREE.OctahedronGeometry(1, 0).scale(0.42, 1.7, 0.42);
    case "planet": return new THREE.IcosahedronGeometry(0.85, 1);
    case "eye": return new THREE.SphereGeometry(0.7, 10, 7);
  }
}

/** Arestas nítidas nos sólidos; malha de arame nos de superfície curva. */
const WIRE: Kind[] = ["knot", "ring", "eye"];

interface Piece {
  kind: Kind;
  color: string;
  base: THREE.Vector3;
  scale: number;
  spin: THREE.Vector3;
  bob: number;
  phase: number;
}

function Pieces({ system, count }: { system: PlaySystem; count: number }) {
  const spec = SPEC[system];
  const group = useRef<THREE.Group>(null);
  const items = useRef<(THREE.Group | null)[]>([]);
  const offsets = useRef<THREE.Vector3[]>([]);
  const pointer = useRef({ x: 0, y: 0, active: false });
  const scroll = useRef(0);

  const pieces = useMemo<Piece[]>(() => {
    const rand = mulberry32(system.length * 977 + 13);
    return Array.from({ length: count }, (_, i) => {
      // Espalha em faixas para não amontoar no centro, onde fica o texto.
      const side = i % 2 === 0 ? -1 : 1;
      return {
        kind: spec.kinds[i % spec.kinds.length],
        color: spec.colors[Math.floor(rand() * spec.colors.length)],
        base: new THREE.Vector3(side * (8 + rand() * 9), (rand() - 0.5) * 18, -12 + rand() * 9),
        scale: 0.4 + rand() * 0.75,
        spin: new THREE.Vector3((rand() - 0.5) * 0.5, (rand() - 0.5) * 0.6, (rand() - 0.5) * 0.3),
        bob: 0.3 + rand() * 0.6,
        phase: rand() * Math.PI * 2,
      };
    });
  }, [system, count, spec]);

  const geometries = useMemo(() => {
    const map = new Map<Kind, { geo: THREE.BufferGeometry; edges: THREE.EdgesGeometry | null }>();
    for (const k of new Set(pieces.map((p) => p.kind))) {
      const geo = makeGeometry(k);
      map.set(k, { geo, edges: WIRE.includes(k) ? null : new THREE.EdgesGeometry(geo, 1) });
    }
    return map;
  }, [pieces]);

  useEffect(() => () => {
    for (const g of geometries.values()) { g.geo.dispose(); g.edges?.dispose(); }
  }, [geometries]);

  useEffect(() => {
    offsets.current = pieces.map(() => new THREE.Vector3());
  }, [pieces]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = -((e.clientY / window.innerHeight) * 2 - 1);
      pointer.current.active = true;
    };
    const onLeave = () => { pointer.current.active = false; };
    const onScroll = () => { scroll.current = window.scrollY; };
    onScroll();
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const k = 1 - Math.pow(0.002, dt);
    const p = pointer.current;

    // O mundo inteiro inclina na direção do mouse: profundidade real.
    g.rotation.y += (p.x * 0.28 - g.rotation.y) * k;
    g.rotation.x += (-p.y * 0.16 - g.rotation.x) * k;
    // Rolagem: as peças sobem mais devagar que o texto.
    const targetY = scroll.current * 0.006;
    g.position.y += (targetY - g.position.y) * k;

    // Cursor projetado no plano z = 0 do mundo.
    const cx = p.x * 15;
    const cy = p.y * 9 - g.position.y;

    pieces.forEach((piece, i) => {
      const obj = items.current[i];
      const off = offsets.current[i];
      if (!obj || !off) return;
      const bx = piece.base.x;
      const by = piece.base.y + Math.sin(t * piece.bob + piece.phase) * 0.7;
      // Peças perto do cursor se afastam e giram mais rápido.
      let push = 0;
      if (p.active) {
        const dx = bx - cx;
        const dy = by - cy;
        const d = Math.hypot(dx, dy) || 1;
        push = Math.max(0, 1 - d / 5);
        off.x += ((dx / d) * push * 2.4 - off.x) * k;
        off.y += ((dy / d) * push * 2.4 - off.y) * k;
        off.z += (push * 1.5 - off.z) * k;
      } else {
        off.multiplyScalar(1 - k);
      }
      obj.position.set(bx + off.x, by + off.y, piece.base.z + off.z);
      const boost = 1 + push * 4;
      obj.rotation.x += piece.spin.x * dt * boost;
      obj.rotation.y += piece.spin.y * dt * boost;
      obj.rotation.z += piece.spin.z * dt * boost;
    });
  });

  return (
    <group ref={group}>
      {pieces.map((piece, i) => {
        const geo = geometries.get(piece.kind)!;
        return (
          <group
            key={i}
            ref={(el) => { items.current[i] = el; }}
            position={piece.base}
            scale={piece.scale}
            rotation={[piece.phase, piece.phase * 0.7, 0]}
          >
            {geo.edges ? (
              <>
                <mesh geometry={geo.geo}>
                  <meshBasicMaterial color={piece.color} transparent opacity={0.04} depthWrite={false} blending={THREE.AdditiveBlending} />
                </mesh>
                <lineSegments geometry={geo.edges}>
                  <lineBasicMaterial color={piece.color} transparent opacity={0.38} depthWrite={false} blending={THREE.AdditiveBlending} />
                </lineSegments>
              </>
            ) : (
              <mesh geometry={geo.geo}>
                <meshBasicMaterial color={piece.color} wireframe transparent opacity={0.13} depthWrite={false} blending={THREE.AdditiveBlending} />
              </mesh>
            )}
            {piece.kind === "planet" && (
              <mesh rotation={[Math.PI / 2.4, 0, 0]}>
                <torusGeometry args={[1.45, 0.03, 4, 64]} />
                <meshBasicMaterial color={piece.color} transparent opacity={0.35} depthWrite={false} blending={THREE.AdditiveBlending} />
              </mesh>
            )}
            {piece.kind === "eye" && (
              <mesh position={[0, 0, 0.62]}>
                <sphereGeometry args={[0.18, 12, 8]} />
                <meshBasicMaterial color={piece.color} transparent opacity={0.6} depthWrite={false} blending={THREE.AdditiveBlending} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}

export default function GuideScene({ system, tier }: { system: PlaySystem; tier: PerfTier }) {
  return (
    <div aria-hidden className="guide-scene">
      <Canvas
        dpr={tier === "high" ? [1, 1.5] : 1}
        camera={{ position: [0, 0, 14], fov: 55 }}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power", stencil: false }}
        style={{ background: "transparent" }}
      >
        <Pieces system={system} count={tier === "high" ? 16 : 8} />
      </Canvas>
    </div>
  );
}
