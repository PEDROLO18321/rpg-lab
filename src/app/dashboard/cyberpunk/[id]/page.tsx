import { redirect, notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { openableBy } from "@/lib/party/access";
import { SheetFrame } from "@/components/party/SheetFrame";
import { SheetClient } from "./SheetClient";

export default async function CyberpunkSheetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/login");

  const { id } = await params;

  const character = await prisma.character.findFirst({
    where: { id, ...openableBy(session.user.id) },
    omit: { shareToken: true }, // vai inteiro para o navegador, e o mestre editor não pode ver o link
    include: { cyberpunkSheet: true, user: { select: { name: true } } },
  });

  if (!character || !character.cyberpunkSheet) notFound();

  return (
    <SheetFrame characterId={id} system="cyberpunk" viewer={session.user}>
      <SheetClient character={character as never} />
    </SheetFrame>
  );
}
