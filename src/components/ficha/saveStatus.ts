// Estado e frase do rodapé de salvar, iguais nas seis fichas. Começa "clean":
// ao abrir o Editar não há nada para salvar, então o botão fica desativado.
export type SaveState = "clean" | "dirty" | "saving" | "saved";

export const SAVE_TEXT: Record<SaveState, string> = {
  clean: "Sem alterações.",
  dirty: "Há alterações ainda não salvas.",
  saving: "Salvando…",
  saved: "Alterações salvas.",
};
