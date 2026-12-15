"use client";

import { Sessions } from "@/components/mesa/Sessions";
import type { CthulhuApi } from "@/lib/cthulhu/useCthulhuCampaign";

export function CthulhuSessions({ api }: { api: CthulhuApi }) {
  return <Sessions api={api} who="os investigadores" />;
}
