import { NextRequest, NextResponse } from "next/server";
import { authedSystemContext, dndEdition } from "@/lib/apiAuth";
import { ImportError } from "@/lib/characterTransfer";
import { readCreation } from "@/lib/characterImport";
import { createCharacter } from "@/lib/dnd/characterService";
import { bookFor } from "@/lib/dnd/bookFor";

export async function POST(req: NextRequest) {
  const edition = dndEdition(req);
  const ctx = await authedSystemContext(edition);
  if (!ctx.ok) return NextResponse.json({ error: ctx.error }, { status: ctx.status });

  try {
    const body = await readCreation(req);
    const result = await createCharacter({ ...body, userId: ctx.userId, systemId: ctx.systemId }, bookFor(edition));
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
    return NextResponse.json({ id: result.id }, { status: 201 });
  } catch (err) {
    if (err instanceof ImportError) return NextResponse.json({ error: err.message }, { status: err.status });
    console.error("[POST /api/dnd/characters]", err);
    return NextResponse.json({ error: "Erro interno. Tente novamente." }, { status: 500 });
  }
}
