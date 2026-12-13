"use client";

import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";
import { useRemovePhoto, useSession } from "../context";

export function PhotoSetting() {
  const { member, googlePhoto } = useSession();
  const remove = useRemovePhoto();
  // nothing to offer until Google is set up, unless there is a photo to take off
  if (!googlePhoto && !member.photo) return null;

  return (
    <section className="section">
      <h3 className="text-heading">{t("photo.title")}</h3>
      <div className="actions">
        <Avatar name={member.name} photo={member.photo} />
        {googlePhoto && <Button onClick={() => window.location.assign("/api/auth/google")}>{t("photo.google")}</Button>}
        {member.photo && (
          <Button onClick={() => remove.mutate()} disabled={remove.isPending}>
            {t("photo.remove")}
          </Button>
        )}
      </div>
    </section>
  );
}
