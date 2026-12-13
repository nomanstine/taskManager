"use client";

import Link from "next/link";
import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form";
import { errorText, t } from "@/lib/i18n";
import { RESET_HOURS } from "@/shared/constants";
import { useForgotPassword } from "../hooks";

export function ForgotPasswordForm() {
  const forgot = useForgotPassword();
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    forgot.mutate(String(new FormData(event.currentTarget).get("email")));
  };

  return (
    <form className="auth-card" onSubmit={submit}>
      <h1 className="text-brand">{t("forgot.title")}</h1>
      {forgot.isSuccess ? (
        <p className="text-body" role="status">
          {t("forgot.sent", { hours: RESET_HOURS })}
        </p>
      ) : (
        <>
          <p className="text-body">{t("forgot.hint")}</p>
          <Input name="email" type="email" required autoComplete="email" placeholder={t("fields.email")} aria-label={t("fields.email")} autoFocus />
          <Button type="submit" variant="primary" disabled={forgot.isPending}>
            {t("forgot.send")}
          </Button>
          {forgot.error && (
            <p className="text-error" role="alert">
              {errorText(forgot.error)}
            </p>
          )}
        </>
      )}
      <Link className="text-link" href="/sign-in">
        {t("auth.goSignIn")}
      </Link>
    </form>
  );
}
