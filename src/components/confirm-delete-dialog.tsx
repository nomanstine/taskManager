"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/form";
import { t } from "@/lib/i18n";

type Props = { title: string; warning: string; word: string; onClose: () => void; onConfirm: () => Promise<unknown> };

const squash = (value: string) => value.replace(/\s+/g, " ").trim();

/** Delete only after the person types the name, as on GitHub. */
export function ConfirmDeleteDialog({ title, warning, word, onClose, onConfirm }: Props) {
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const matches = squash(typed) === squash(word);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!matches || busy) return;
    setBusy(true);
    await onConfirm().then(onClose, () => setBusy(false));
  };

  return (
    <Dialog title={title} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <p className="text-body">{warning}</p>
        <Field label={`${t("confirm.type")} “${word}” ${t("confirm.below")}`}>
          <Input value={typed} onChange={(event) => setTyped(event.target.value)} autoComplete="off" autoFocus />
        </Field>
        <div className="actions">
          <Button type="submit" variant="danger" disabled={!matches || busy}>
            {t("actions.delete")}
          </Button>
          <Button onClick={onClose}>{t("actions.cancel")}</Button>
        </div>
      </form>
    </Dialog>
  );
}
