import type { Instrumentation } from "next";

// Todo erro de servidor que o Next captura vai para o registro de erros
// (lib/errorLog.ts). Só no runtime Node, onde o Prisma funciona.
export const onRequestError: Instrumentation.onRequestError = async (err, request, context) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { registraErro } = await import("@/lib/errorLog");
  const e = err instanceof Error ? err : new Error(String(err));
  await registraErro({
    message: e.message,
    digest: typeof err === "object" && err !== null && "digest" in err ? String(err.digest) : undefined,
    stack: e.stack,
    method: request.method,
    path: request.path,
    route: context.routePath,
    kind: context.routeType,
  });
};
