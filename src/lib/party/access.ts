// ─── Quem abre e altera uma ficha ────────────────────────────────────────────
// O dono sempre. Além dele, só o mestre cuja campanha recebeu a ficha como
// editor. Apagar, duplicar, exportar e compartilhar continuam exclusivos do dono.
import { after } from "next/server";
import { prisma } from "@/lib/prisma";
import { canUseSystemOf } from "@/lib/access/viewer";

const editorOf = (userId: string) => ({
  campaignCharacters: { some: { canEdit: true, campaign: { ownerId: userId } } },
});

/** Filtro das fichas que o usuário abre por inteiro. */
export const openableBy = (userId: string) => ({ OR: [{ userId }, editorOf(userId)] });

/**
 * Confere se o usuário pode gravar na ficha (e usar o sistema dela) e anota de que lado veio a mudança,
 * para o outro lado ser avisado (ver SheetAccess). Chame em toda rota que grava.
 */
export async function canEditSheet(characterId: string, ownerId: string, userId: string): Promise<boolean> {
  if (!(await canUseSystemOf(characterId, userId))) return false;
  const editedAt = new Date();
  if (ownerId === userId) {
    // Depois da resposta: o dono não espera por uma anotação que só o mestre usa.
    after(() => prisma.character.updateMany({
      where: { id: characterId, campaignCharacters: { some: { canEdit: true } } },
      data: { playerEditedAt: editedAt },
    }));
    return true;
  }
  const { count } = await prisma.character.updateMany({
    where: { id: characterId, ...editorOf(userId) },
    data: { masterEditedAt: editedAt },
  });
  return count > 0;
}
