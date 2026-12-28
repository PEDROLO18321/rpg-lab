"use client";

import { SessionProvider } from "next-auth/react";
import { LangProvider } from "@/lib/i18n/client";
import type { Lang } from "@/lib/i18n";

export function Providers({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  return (
    <LangProvider lang={lang}>
      <SessionProvider>{children}</SessionProvider>
    </LangProvider>
  );
}
