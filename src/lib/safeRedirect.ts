/** Só caminhos do próprio site: "/algo". Endereço de fora ou "//host" vira "/". */
export const safeRedirect = (v: unknown): string =>
  typeof v === "string" && v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/\\") ? v : "/";
