import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { AppShell } from "@/features/session/components/app-shell";
import { SessionProvider } from "@/features/session/context";
import { getSession } from "@/server/services/settings";
import { currentMember } from "@/server/session";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const member = await currentMember();
  if (!member) redirect("/sign-in");

  return (
    <SessionProvider session={await getSession(member)}>
      <Suspense>
        <AppShell>{children}</AppShell>
      </Suspense>
    </SessionProvider>
  );
}
