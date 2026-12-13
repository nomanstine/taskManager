"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { errorText, t } from "@/lib/i18n";
import { PASSWORD_MIN } from "@/shared/constants";
import { useSetup } from "../hooks";

/** The first account, on an empty database. */
export function SetupForm() {
  const setup = useSetup();
  const [problem, setProblem] = useState<string>();
  const error = problem ?? (setup.error && errorText(setup.error));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const value = (name: string) => String(form.get(name));
    if (value("password").length < PASSWORD_MIN) return setProblem(t("auth.short", { count: PASSWORD_MIN }));
    if (value("password") !== value("again")) return setProblem(t("auth.mismatch"));
    setProblem(undefined);
    setup.mutate({ code: value("code"), name: value("name"), email: value("email"), password: value("password") });
  };

  return (
    <form className="auth-card" onSubmit={submit}>
      <h1 className="text-brand">{t("setup.title")}</h1>
      <p className="text-body">{t("setup.hint")}</p>
      <Field label={t("setup.code")}>
        <Input name="code" type="password" required autoComplete="off" autoFocus />
      </Field>
      <Field label={t("fields.name")}>
        <Input name="name" required maxLength={40} autoComplete="name" />
      </Field>
      <Field label={t("fields.email")}>
        <Input name="email" type="email" required autoComplete="email" />
      </Field>
      <Field label={t("auth.newPassword", { count: PASSWORD_MIN })}>
        <Input name="password" type="password" required autoComplete="new-password" />
      </Field>
      <Field label={t("auth.again")}>
        <Input name="again" type="password" required autoComplete="new-password" />
      </Field>
      <Button type="submit" variant="primary" disabled={setup.isPending || setup.isSuccess}>
        {t("setup.create")}
      </Button>
      {error && (
        <p className="text-error" role="alert">
          {error}
        </p>
      )}
    </form>
  );
}
