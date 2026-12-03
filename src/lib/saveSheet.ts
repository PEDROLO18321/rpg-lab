// ─── Gravação da ficha durante o jogo ────────────────────────────────────────
// Cada toque em PV, PE ou sanidade grava na hora. Uma requisição por vez: em
// paralelo elas chegam fora de ordem, e o valor antigo venceria. O que muda
// enquanto uma está no ar segue junto na próxima, e sem internet tenta de novo.

interface Queue { pending: Record<string, unknown> | null; done: Promise<void> }

const queues = new Map<string, Queue>();
const RETRY_MS = 2000;

/** Resolve quando tudo o que estava na fila daquela ficha foi enviado. */
export function saveSheet(url: string, data: Record<string, unknown>): Promise<void> {
  const open = queues.get(url);
  if (open) {
    open.pending = { ...open.pending, ...data };
    return open.done;
  }
  const queue: Queue = { pending: data, done: Promise.resolve() };
  queues.set(url, queue);
  queue.done = drain(url, queue);
  return queue.done;
}

async function drain(url: string, queue: Queue) {
  while (queue.pending) {
    const data = queue.pending;
    queue.pending = null;
    const body = JSON.stringify(data);
    try {
      await fetch(url, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body,
        // Fechar a página não cancela o envio; o navegador só aceita isso em corpo pequeno.
        keepalive: body.length < 20_000,
      });
    } catch {
      queue.pending = { ...data, ...(queue.pending as Queue["pending"]) };
      await new Promise((resolve) => setTimeout(resolve, RETRY_MS));
    }
  }
  queues.delete(url);
}
