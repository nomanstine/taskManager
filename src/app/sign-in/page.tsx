import { redirect } from "next/navigation";
import { SignInForm } from "@/features/auth/components/sign-in-form";
import { setupOpen } from "@/server/services/auth";
import { currentMember } from "@/server/session";

export default async function Page() {
  if (await currentMember()) redirect("/board");
  if (await setupOpen()) redirect("/setup");
  return (
    <main className="centered">
      <SignInForm />
    </main>
  );
}
