import { redirect } from "next/navigation";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";
import { currentMember } from "@/server/session";

export default async function Page() {
  if (await currentMember()) redirect("/board");
  return (
    <main className="centered">
      <ForgotPasswordForm />
    </main>
  );
}
