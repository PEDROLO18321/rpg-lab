"use client";

import { useSyncExternalStore } from "react";

// Barras do topo seguem a da home: transparentes enquanto a página está no
// início e viram vidro fosco depois de rolar, quando há conteúdo por baixo.
function subscribe(cb: () => void) {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
}

export function useScrolled(threshold = 24): boolean {
  return useSyncExternalStore(subscribe, () => window.scrollY > threshold, () => false);
}
