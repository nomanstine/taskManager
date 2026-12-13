import { redirect } from "next/navigation";
import { SetupForm } from "@/features/auth/components/setup-form";
import { setupOpen } from "@/server/services/auth";
import { currentMember } from "@/server/session";

export default async function Page() {
  if (await currentMember()) redirect("/board");
  if (!(await setupOpen())) redirect("/sign-in");
  return (
    <main className="centered">
      <SetupForm />
    </main>
  );
}
