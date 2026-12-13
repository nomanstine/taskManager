"use client";

import { Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Field, Input } from "@/components/ui/form";
import { t } from "@/lib/i18n";
import { INVITE_DAYS } from "@/shared/constants";
import type { InviteLink, Member } from "@/shared/types";
import { useCancelInvite, useInviteMember, useMembers, useRenewInvite } from "../hooks";
import { LinkView } from "./link-view";

export function InviteDialog({ onClose }: { onClose: () => void }) {
  const { data: members = [] } = useMembers();
  const inviteMember = useInviteMember();
  const renew = useRenewInvite();
  const cancel = useCancelInvite();
  const [link, setLink] = useState<InviteLink>();
  const [removing, setRemoving] = useState<Member>();
  const waiting = members.filter((member) => !member.joined);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await inviteMember
      .mutateAsync({ name: String(form.get("name")), email: String(form.get("email")) })
      .then(setLink, () => {});
  };

  if (link) {
    return (
      <LinkView
        title={t("members.linkTitle", { name: link.member.name })}
        hint={t(link.mailed ? "members.linkMailed" : "members.linkHint", { email: link.member.email, days: INVITE_DAYS })}
        url={link.url}
        onClose={onClose}
      />
    );
  }

  return (
    <Dialog title={t("members.inviteTitle")} onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <Field label={t("fields.name")}>
          <Input name="name" required maxLength={40} autoFocus />
        </Field>
        <Field label={t("fields.email")}>
          <Input name="email" type="email" required />
        </Field>
        <div className="actions">
          <Button type="submit" variant="primary" disabled={inviteMember.isPending}>
            {t("members.createLink")}
          </Button>
          <Button onClick={onClose}>{t("actions.cancel")}</Button>
        </div>
      </form>
      {waiting.length > 0 && (
        <>
          <p className="text-label">{t("members.waiting")}</p>
          {waiting.map((member) => (
            <div key={member.id} className="actions">
              <span className="text-body">{member.name}</span>
              <span className="text-caption">{member.email}</span>
              <span className="spacer" />
              <Button size="sm" onClick={() => renew.mutateAsync(member.id).then(setLink, () => {})}>
                {t("members.link")}
              </Button>
              <Button size="icon" variant="danger" title={t("members.cancelInvite")} aria-label={t("members.cancelInvite")} onClick={() => setRemoving(member)}>
                <Trash2 />
              </Button>
            </div>
          ))}
        </>
      )}
      {removing && (
        <ConfirmDeleteDialog
          title={t("members.cancelInvite")}
          warning={t("members.cancelWarning", { name: removing.name })}
          word={removing.name}
          onClose={() => setRemoving(undefined)}
          onConfirm={() => cancel.mutateAsync(removing.id)}
        />
      )}
    </Dialog>
  );
}
