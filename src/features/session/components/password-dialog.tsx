"use client";

import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/form";
import { useChangePassword } from "@/features/auth/hooks";
import { errorText, t } from "@/lib/i18n";
import { PASSWORD_MIN } from "@/shared/constants";

export function PasswordDialog({ onClose }: { onClose: () => void }) {
  const change = useChangePassword();
  const [problem, setProblem] = useState<string>();
  const error = problem ?? (change.error && errorText(change.error));

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));
    if (password.length < PASSWORD_MIN) return setProblem(t("auth.short", { count: PASSWORD_MIN }));
    if (password !== form.get("again")) return setProblem(t("auth.mismatch"));
    setProblem(undefined);
    // a failure is shown under the fields
    await change.mutateAsync({ current: String(form.get("current")), password }).then(
      () => {
        toast(t("password.changed"));
        onClose();
      },
      () => {},
    );
  };

  return (
    <Dialog title={t("password.title")} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <Field label={t("password.current")}>
          <Input name="current" type="password" required autoComplete="current-password" autoFocus />
        </Field>
        <Field label={t("auth.newPassword", { count: PASSWORD_MIN })}>
          <Input name="password" type="password" required autoComplete="new-password" />
        </Field>
        <Field label={t("auth.again")}>
          <Input name="again" type="password" required autoComplete="new-password" />
        </Field>
        {error && (
          <p className="text-error" role="alert">
            {error}
          </p>
        )}
        <div className="actions">
          <Button type="submit" variant="primary" disabled={change.isPending}>
            {t("actions.save")}
          </Button>
          <Button onClick={onClose}>{t("actions.cancel")}</Button>
        </div>
      </form>
    </Dialog>
  );
}
