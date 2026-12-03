// O mestre vê a ficha ao vivo, então nenhum toque do jogador pode se perder nem
// chegar fora de ordem.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { saveSheet } from "@/lib/saveSheet";

const sent: unknown[] = [];
let answer: () => Promise<unknown>;

beforeEach(() => {
  vi.useFakeTimers();
  sent.length = 0;
  answer = () => new Promise((resolve) => setTimeout(resolve, 100));
  vi.stubGlobal("fetch", (_url: string, init: { body: string }) => {
    sent.push(JSON.parse(init.body));
    return answer();
  });
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

describe("gravação da ficha", () => {
  it("envia o primeiro toque na hora e junta os seguintes, com o último valor", async () => {
    saveSheet("/a", { pv: 9 });
    saveSheet("/a", { pv: 8, pe: 3 });
    const done = saveSheet("/a", { pv: 7 });
    expect(sent).toEqual([{ pv: 9 }]);
    await vi.runAllTimersAsync();
    await done;
    expect(sent).toEqual([{ pv: 9 }, { pv: 7, pe: 3 }]);
  });

  it("sem internet, tenta de novo sem desfazer o toque mais novo", async () => {
    answer = () => Promise.reject(new Error("offline"));
    const done = saveSheet("/b", { pv: 9, pe: 3 });
    saveSheet("/b", { pv: 8 });
    await vi.advanceTimersByTimeAsync(1000);
    answer = () => Promise.resolve();
    await vi.runAllTimersAsync();
    await done;
    expect(sent).toEqual([{ pv: 9, pe: 3 }, { pv: 8, pe: 3 }]);
  });
});
