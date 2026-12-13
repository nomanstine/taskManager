"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, NativeSelect } from "@/components/ui/form";
import { daysLabel } from "@/lib/format";
import { t } from "@/lib/i18n";
import { ARCHIVE_DAY_OPTIONS, THEMES } from "@/shared/constants";
import { settingsSchema } from "@/shared/schemas";
import { useSaveSettings, useSession } from "../context";
import { PasswordSetting } from "./password-setting";
import { PhotoSetting } from "./photo-setting";

export function SettingsDialog({ onClose }: { onClose: () => void }) {
  const { member, settings } = useSession();
  const save = useSaveSettings();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const input = settingsSchema.parse({ theme: form.get("theme"), autoArchiveDays: Number(form.get("days")) });
    await save.mutateAsync(input).then(onClose, () => {});
  };

  return (
    <Dialog title={t("settings.title")} onClose={onClose}>
      <PhotoSetting />
      <form className="form section" onSubmit={submit}>
        <Field label={t("settings.theme")}>
          <NativeSelect name="theme" defaultValue={member.theme} options={THEMES.map((v) => ({ value: v, label: t(`theme.${v}`) }))} />
        </Field>
        <Field label={t("settings.autoArchive")}>
          <NativeSelect
            name="days"
            defaultValue={settings.autoArchiveDays}
            options={ARCHIVE_DAY_OPTIONS.map((v) => ({ value: v, label: daysLabel(v) }))}
          />
        </Field>
        <div className="actions">
          <Button type="submit" variant="primary">
            {t("actions.save")}
          </Button>
          <Button onClick={onClose}>{t("actions.cancel")}</Button>
        </div>
      </form>
      <PasswordSetting />
    </Dialog>
  );
}
