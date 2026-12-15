"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { makeDiceGeometry } from "./diceGeometry";

/**
 * Dado de vida da classe escolhida, no cabeçalho do detalhe: a esfera
 * facetada (a "essência" do personagem) se condensa no dado da classe
 * (d6 a d12), girando rápido enquanto toma forma, e assenta em giro lento.
 * Trocar de classe (`replay`) refaz a transformação. Um canvas só na página.
 *
 * Importe apenas via ClassDie.tsx (dynamic, ssr off, tier-gated).
 */

// Literais da paleta Nexus Arcano: o three.js não lê variável CSS.
const GOLD = { color: "#b388ff", emissive: "#2a1166", metalness: 0.5, roughness: 0.34 } as const;

function OrbToDie({ sides, replay }: { sides: number; replay: string }) {
  const sphere = useRef<THREE.Mesh>(null);
  const die = useRef<THREE.Mesh>(null);
  const morph = useRef(0); // 0 = esfera · 1 = dado (suavizado)

  const sphereGeo = useMemo(() => new THREE.IcosahedronGeometry(0.8, 3), []);
  const dieGeo = useMemo(() => makeDiceGeometry(sides), [sides]);
  useEffect(() => () => sphereGeo.dispose(), [sphereGeo]);
  useEffect(() => () => dieGeo.dispose(), [dieGeo]);

  // Nova classe: volta à esfera e forma o dado de novo.
  useEffect(() => {
    morph.current = 0;
  }, [replay]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    morph.current += (1 - morph.current) * (1 - Math.pow(0.02, dt));
    const k = morph.current;

    const s = sphere.current;
    if (s) {
      s.visible = k < 0.985;
      s.scale.setScalar(Math.max(0.0001, (1 - k) * (1 + Math.sin(t * 1.8) * 0.04)));
      s.rotation.y += dt * 0.8;
    }

    const d = die.current;
    if (d) {
      d.visible = k > 0.015;
      d.scale.setScalar(Math.max(0.0001, k * 0.8));
      d.rotation.y += dt * (0.5 + (1 - k) * 7);
      d.rotation.x += dt * (0.2 + (1 - k) * 3.5);
    }
  });

  return (
    <>
      <mesh ref={sphere} geometry={sphereGeo}>
        <meshStandardMaterial {...GOLD} flatShading />
      </mesh>
      <mesh ref={die} geometry={dieGeo} visible={false}>
        <meshStandardMaterial {...GOLD} flatShading />
      </mesh>
    </>
  );
}

export default function ClassDieScene({ sides, replay, size }: { sides: number; replay: string; size: number }) {
  return (
    <div aria-hidden style={{ width: size, height: size }}>
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 3], fov: 40 }}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power", stencil: false }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={0.65} />
        <directionalLight position={[2.5, 4, 3]} intensity={1.3} />
        <pointLight position={[-2, 1, 2]} intensity={0.45} color="#3ee6ff" />
        <OrbToDie sides={sides} replay={replay} />
      </Canvas>
    </div>
  );
}
