"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { createContext, useContext, useEffect, type ReactNode } from "react";
import { toast } from "sonner";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api";
import { t } from "@/lib/i18n";
import type { SettingsInput } from "@/shared/schemas";
import type { Session } from "@/shared/types";

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ session, children }: { session: Session; children: ReactNode }) {
  return <SessionContext.Provider value={session}>{children}</SessionContext.Provider>;
}

export const useSession = () => useContext(SessionContext)!;

export function useRemovePhoto() {
  const router = useRouter();
  // the signed-in member comes with the page, so fetch the page again
  return useAction(() => api.delete("/api/auth/google"), { onSuccess: () => router.refresh() });
}

/** Says how the trip to Google went, then drops the note from the address bar. */
export function usePhotoNotice() {
  const router = useRouter();
  const result = useSearchParams().get("photo");
  const pathname = usePathname();
  useEffect(() => {
    if (!result) return;
    if (result === "saved") toast.success(t("profile.photoSaved"), { id: "photo" });
    else toast.error(t("profile.photoFailed"), { id: "photo" });
    router.replace(pathname);
  }, [result, pathname, router]);
}

export function useSaveSettings() {
  const router = useRouter();
  return useAction((input: SettingsInput) => api.patch("/api/session", input), {
    onSuccess: (_, input) => {
      document.documentElement.dataset.mode = input.theme;
      router.refresh();
    },
  });
}
