"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Edges } from "@react-three/drei";
import * as THREE from "three";
import { TUMBLE_MS } from "./diceConstants";
import { makeDiceGeometry } from "./diceGeometry";

/**
 * Dado 3D de baixo custo (poliedros procedurais, sem assets), com verniz.
 * Gira devagar em idle; quando `rollToken` muda, o dado pula e dá um tumble
 * com desaceleração (≈ TUMBLE_MS) — o consumidor exibe o resultado em HTML
 * depois (texto nítido + acessível fora do canvas).
 *
 * Carregue via next/dynamic { ssr: false }.
 */

function DieMesh({
  sides, rollToken, color, edgeColor, emissive,
}: { sides: number; rollToken: number; color: string; edgeColor: string; emissive: string }) {
  const mesh = useRef<THREE.Mesh>(null);
  const geometry = useMemo(() => makeDiceGeometry(sides), [sides]);
  // Inicia em 0 (nenhuma rolagem): montar já com rollToken > 0 (ex.: toast
  // que aparece junto com a rolagem) dispara o tumble imediatamente.
  const lastToken = useRef(0);
  const tumbleLeft = useRef(0); // segundos restantes de tumble
  const axis = useRef(new THREE.Vector3(1, 1, 0).normalize());
  const idle = useRef(1); // 0 logo depois de assentar → 1: o giro parado volta aos poucos

  // geometria trocada (sides) ou desmontada → libera GPU
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame((_, delta) => {
    const m = mesh.current;
    if (!m) return;
    const dt = Math.min(delta, 0.05);

    if (rollToken !== lastToken.current) {
      lastToken.current = rollToken;
      tumbleLeft.current = TUMBLE_MS / 1000;
      axis.current
        .set(Math.random() - 0.5, Math.random() + 0.5, Math.random() - 0.5)
        .normalize();
    }

    if (tumbleLeft.current > 0) {
      tumbleLeft.current = Math.max(0, tumbleLeft.current - dt);
      const p = tumbleLeft.current / (TUMBLE_MS / 1000); // 1 → 0
      const t = 1 - p; // 0 → 1
      // Giro forte no começo que perde força como um dado de verdade.
      const speed = 2.5 + 24 * p * p * p;
      m.rotateOnAxis(axis.current, speed * dt);
      // Pulo alto, depois um quique pequeno antes de parar.
      const y = t < 0.72 ? Math.sin((Math.PI * t) / 0.72) * 0.42 : Math.sin((Math.PI * (t - 0.72)) / 0.28) * 0.09;
      m.position.y = y;
      m.scale.setScalar(1 + y * 0.28);
      idle.current = 0;
    } else {
      m.position.y *= 0.8;
      m.scale.setScalar(1);
      // idle: rotação lenta, que volta suave depois da rolagem
      idle.current = Math.min(1, idle.current + dt * 0.8);
      const ease = idle.current * idle.current;
      m.rotation.y += dt * 0.5 * ease;
      m.rotation.x += dt * 0.18 * ease;
    }
  });

  return (
    <mesh ref={mesh} geometry={geometry}>
      <meshPhysicalMaterial
        color={color}
        metalness={0.4}
        roughness={0.26}
        clearcoat={1}
        clearcoatRoughness={0.18}
        emissive={emissive}
        flatShading
      />
      <Edges threshold={10} color={edgeColor} lineWidth={1.8} transparent opacity={0.95} />
    </mesh>
  );
}

interface Dice3DProps {
  sides: number;
  size: number;          // px (largura = altura)
  rollToken?: number;    // incremente para disparar o tumble
  className?: string;
  color?: string;        // cor do corpo do dado
  edgeColor?: string;    // cor das arestas + luz de realce
  emissive?: string;     // brilho interno
}

export default function Dice3D({
  sides, size, rollToken = 0, className,
  color = "#f5a524", edgeColor = "#ffcf6b", emissive = "#3a2506",
}: Dice3DProps) {
  return (
    <div
      aria-hidden
      className={className}
      style={{ width: size, height: size, pointerEvents: "none" }}
    >
      <Canvas
        dpr={[1, 2]}
        camera={{ position: [0, 0, 3.4], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
        style={{ background: "transparent" }}
      >
        <ambientLight intensity={0.7} />
        <directionalLight position={[3, 5, 4]} intensity={1.4} />
        <pointLight position={[-3, -2, 2]} intensity={0.5} color={edgeColor} />
        {/* Luz de contorno atrás: separa o dado do fundo escuro. */}
        <directionalLight position={[-2, 1, -4]} intensity={0.9} color={edgeColor} />
        <DieMesh sides={sides} rollToken={rollToken} color={color} edgeColor={edgeColor} emissive={emissive} />
      </Canvas>
    </div>
  );
}
