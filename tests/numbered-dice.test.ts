import { describe, expect, it } from "vitest";
import * as THREE from "three";
import { makeDie, type DieKind } from "@/components/three/numberedDice";

/** Para onde aponta a face de um valor, no próprio dado. */
function facing(kind: DieKind) {
  const { pose } = makeDie(kind);
  return new Map([...pose].map(([v, q]) => [v, new THREE.Vector3(0, 0, 1).applyQuaternion(q.clone().invert())]));
}

describe("dado numerado da landing", () => {
  it.each([["d20", 1, 20], ["d10", 0, 9]] as const)("%s tem uma face por valor e opostos com soma fixa", (kind, min, max) => {
    const faces = facing(kind);
    expect([...faces.keys()].sort((a, b) => a - b)).toEqual(Array.from({ length: max - min + 1 }, (_, i) => min + i));
    for (const [v, n] of faces) expect(n.dot(faces.get(min + max - v)!)).toBeCloseTo(-1, 2);
  });

  it.each(["d20", "d10"] as const)("%s: a placa acesa é a que fica de frente para a câmera", (kind) => {
    const die = makeDie(kind);
    for (const [v, n] of facing(kind)) {
      const { number } = die.lit(v);
      const normal = new THREE.Vector3().fromBufferAttribute(number.getAttribute("normal"), number.drawRange.start);
      expect(normal.dot(n)).toBeCloseTo(1, 4);
    }
  });
});
