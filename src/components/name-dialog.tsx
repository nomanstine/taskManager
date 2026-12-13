"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/form";
import { t } from "@/lib/i18n";

type Props = { title: string; initial?: string; onClose: () => void; onSubmit: (name: string) => Promise<unknown> };

export function NameDialog({ title, initial, onClose, onSubmit }: Props) {
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name")).trim();
    if (!name) return;
    // on failure the global handler shows the reason and the dialog stays open
    await onSubmit(name).then(onClose, () => {});
  };
  return (
    <Dialog title={title} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <Field label={t("fields.name")}>
          <Input name="name" defaultValue={initial} required maxLength={80} autoFocus />
        </Field>
        <div className="actions">
          <Button type="submit" variant="primary">
            {t("actions.save")}
          </Button>
          <Button onClick={onClose}>{t("actions.cancel")}</Button>
        </div>
      </form>
    </Dialog>
  );
}
