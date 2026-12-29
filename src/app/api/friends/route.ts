// Amigos da conta: lista, pedidos, bloqueados, código, link e apelido (GET);
// pedir, aceitar, recusar, desfazer, bloquear, desbloquear, denunciar, trocar o
// link, trocar o apelido e aceitar por link (POST).
import { NextResponse } from "next/server";
import { getViewer } from "@/lib/access/viewer";
import { getT } from "@/lib/i18n/server";
import { registraTentativa } from "@/lib/rateLimit";
import * as friends from "@/lib/friends/service";
import { reportPerson } from "@/lib/friends/report";
import { isReportReason } from "@/lib/friends/rules";
import { FRIEND_ERROR, GENERIC, HANDLE_ERROR } from "@/lib/friends/messages";

export async function GET() {
  const viewer = await getViewer();
  const t = await getT();
  if (!viewer) return NextResponse.json({ error: t(GENERIC.unauthorized) }, { status: 401 });
  const [invite, lists] = await Promise.all([friends.myInvite(viewer.id), friends.friendsOf(viewer.id)]);
  return NextResponse.json({ code: friends.showCode(invite.code), token: invite.token, handle: viewer.handle, ...lists });
}

const str = (v: unknown) => (typeof v === "string" && v.length <= 80 ? v : undefined);

export async function POST(req: Request) {
  const viewer = await getViewer();
  const t = await getT();
  if (!viewer) return NextResponse.json({ error: t(GENERIC.unauthorized) }, { status: 401 });
  const userId = viewer.id;
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const other = str(body.userId);
  const fail = (error: string, status: number) => NextResponse.json({ error }, { status });
  const result = (r: { ok: true; value: friends.FriendStatus } | { ok: false; error: friends.FriendError; status: number }) =>
    r.ok ? NextResponse.json({ status: r.value }) : fail(t(FRIEND_ERROR[r.error]), r.status);

  switch (body.action) {
    case "request": {
      const limit = await registraTentativa(`amizade:${userId}`, { max: 30, janelaSeg: 3600 });
      if (!limit.permitido) return fail(t(GENERIC.tooManyRequests), 429);
      return result(await friends.request(userId, { userId: other, code: str(body.code) }));
    }
    case "accept":
      if (!other) return fail(t(GENERIC.invalid), 400);
      return result(await friends.accept(userId, other));
    case "remove":
      if (!other) return fail(t(GENERIC.invalid), 400);
      return NextResponse.json({ status: await friends.remove(userId, other) });
    case "block": {
      if (!other) return fail(t(GENERIC.invalid), 400);
      const allowRequests = body.allowRequests === true;
      const r = await friends.block(userId, other, allowRequests);
      return r.ok ? NextResponse.json({ status: r.value, blockAllowsRequests: allowRequests }) : result(r);
    }
    case "unblock":
      if (!other) return fail(t(GENERIC.invalid), 400);
      return NextResponse.json({ status: await friends.unblock(userId, other) });
    case "report": {
      if (!other || !isReportReason(body.reason)) return fail(t(GENERIC.invalid), 400);
      const limit = await registraTentativa(`denuncia:${userId}`, { max: 10, janelaSeg: 3600 });
      if (!limit.permitido) return fail(t(GENERIC.tooManyReports), 429);
      if (!(await reportPerson(userId, other, body.reason, body.note))) return fail(t(FRIEND_ERROR["user-not-found"]), 404);
      return NextResponse.json({ reported: true });
    }
    case "handle": {
      const raw = str(body.handle);
      if (raw === undefined) return fail(t(GENERIC.invalid), 400);
      const limit = await registraTentativa(`apelido:${userId}`, { max: 10, janelaSeg: 86400 });
      if (!limit.permitido) return fail(t(GENERIC.tooManyHandle), 429);
      const r = await friends.setHandle(userId, raw, viewer.isMaster);
      return r.ok ? NextResponse.json({ handle: r.handle }) : fail(t(HANDLE_ERROR[r.problem]), 400);
    }
    case "regenerate": {
      const invite = await friends.myInvite(userId, true);
      return NextResponse.json({ code: friends.showCode(invite.code), token: invite.token });
    }
    case "link": {
      const token = str(body.token);
      if (!token) return fail(t(GENERIC.linkInvalid), 400);
      const r = await friends.acceptLink(userId, token);
      return r.ok ? NextResponse.json({ friend: r.value }) : fail(t(FRIEND_ERROR[r.error]), r.status);
    }
    default:
      return fail(t(GENERIC.unknown), 400);
  }
}
