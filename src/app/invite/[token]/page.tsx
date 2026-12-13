import { SetPasswordForm } from "@/features/auth/components/set-password-form";

export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return (
    <main className="centered">
      <SetPasswordForm token={token} />
    </main>
  );
}
