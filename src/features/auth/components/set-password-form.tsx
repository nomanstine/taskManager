"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { errorText, t } from "@/lib/i18n";
import { PASSWORD_MIN } from "@/shared/constants";
import { useAcceptInvite, useInvite } from "../hooks";

export function SetPasswordForm({ token }: { token: string }) {
  const invite = useInvite(token);
  const accept = useAcceptInvite(token);
  const [problem, setProblem] = useState<string>();

  if (invite.isPending) return <p className="text-caption">{t("common.loading")}</p>;
  if (invite.isError) {
    return (
      <div className="auth-card">
        <p className="text-body">{errorText(invite.error)}</p>
        <Link className="text-link" href="/sign-in">
          {t("auth.goSignIn")}
        </Link>
      </div>
    );
  }

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));
    if (password.length < PASSWORD_MIN) return setProblem(t("auth.short", { count: PASSWORD_MIN }));
    if (password !== form.get("again")) return setProblem(t("auth.mismatch"));
    setProblem(undefined);
    accept.mutate(password);
  };
  const error = problem ?? (accept.error && errorText(accept.error));
  const passwordInput = (name: string, label: string) => (
    <Input name={name} type="password" required autoComplete="new-password" placeholder={label} aria-label={label} />
  );

  return (
    <form className="auth-card" onSubmit={submit}>
      <h1 className="text-brand">{t(invite.data.reset ? "auth.resetTitle" : "auth.welcome", { name: invite.data.name })}</h1>
      <p className="text-body">{t(invite.data.reset ? "auth.resetHint" : "auth.setPasswordHint", { email: invite.data.email })}</p>
      {passwordInput("password", t("auth.newPassword", { count: PASSWORD_MIN }))}
      {passwordInput("again", t("auth.again"))}
      <Button type="submit" variant="primary" disabled={accept.isPending || accept.isSuccess}>
        {t("auth.setPassword")}
      </Button>
      {error && (
        <p className="text-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
