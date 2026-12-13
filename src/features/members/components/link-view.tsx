"use client";

import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/form";
import { t } from "@/lib/i18n";

type Props = { title: string; hint: string; url: string; onClose: () => void };

/** A one-time link to copy and send to a member. */
export function LinkView({ title, hint, url, onClose }: Props) {
  const copy = () =>
    navigator.clipboard.writeText(url).then(
      () => toast(t("members.copied")),
      () => toast.error(t("members.copyFailed")),
    );
  return (
    <Dialog title={title} onClose={onClose}>
      <Input readOnly value={url} onFocus={(event) => event.target.select()} aria-label={t("members.link")} />
      <p className="text-caption">{hint}</p>
      <div className="actions">
        <Button variant="primary" onClick={copy}>
          {t("members.copy")}
        </Button>
        <Button onClick={onClose}>{t("actions.close")}</Button>
      </div>
    </Dialog>
  );
}
