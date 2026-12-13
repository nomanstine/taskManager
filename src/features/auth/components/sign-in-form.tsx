"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { errorText, t } from "@/lib/i18n";
import { useSignIn } from "../hooks";

export function SignInForm() {
  const signIn = useSignIn();
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    signIn.mutate({ email: String(form.get("email")), password: String(form.get("password")) });
  };
  return (
    <form className="auth-card" onSubmit={submit}>
      <h1 className="text-brand">{t("app.name")}</h1>
      <Input name="email" type="email" required autoComplete="email" placeholder={t("fields.email")} aria-label={t("fields.email")} autoFocus />
      <Input name="password" type="password" required autoComplete="current-password" placeholder={t("fields.password")} aria-label={t("fields.password")} />
      <Button type="submit" variant="primary" disabled={signIn.isPending || signIn.isSuccess}>
        {t("auth.signIn")}
      </Button>
      {signIn.error && (
        <p className="text-error" role="alert">
          {errorText(signIn.error)}
        </p>
      )}
      <Link className="text-link" href="/forgot-password">
        {t("forgot.title")}
      </Link>
      <p className="text-caption">{t("auth.signInHint")}</p>
    </form>
  );
}
