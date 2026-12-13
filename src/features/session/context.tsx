"use client";

import { useRouter } from "next/navigation";
import { createContext, useContext, type ReactNode } from "react";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api";
import type { SettingsInput } from "@/shared/schemas";
import type { Session } from "@/shared/types";

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ session, children }: { session: Session; children: ReactNode }) {
  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}

export const useSession = () => useContext(SessionContext)!;

export function useSaveSettings() {
  const router = useRouter();
  return useAction((input: SettingsInput) => api.patch("/api/session", input), {
    onSuccess: (_, input) => {
      document.documentElement.dataset.mode = input.theme;
      router.refresh();
    },
  });
}
