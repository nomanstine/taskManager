"use client";

import { DropdownMenu } from "radix-ui";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useSignOut } from "@/features/auth/hooks";
import { t } from "@/lib/i18n";
import { useSession } from "../context";
import { PasswordDialog } from "./password-dialog";
import { SettingsDialog } from "./settings-dialog";

export function ProfileMenu() {
  const { member } = useSession();
  const signOut = useSignOut();
  const [dialog, setDialog] = useState<"settings" | "password">();

  const items = [
    { label: t("profile.settings"), run: () => setDialog("settings") },
    { label: t("password.title"), run: () => setDialog("password") },
    { label: t("profile.signOut"), run: () => signOut.mutate() },
  ];

  return (
    <>
      <DropdownMenu.Root modal={false}>
        <DropdownMenu.Trigger asChild>
          <Button size="icon" variant="ghost" aria-label={t("profile.menu")}>
            <Avatar name={member.name} />
          </Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content className="menu" align="end" sideOffset={6}>
            <DropdownMenu.Label className="menu-head">
              <Avatar name={member.name} />
              {member.name}
            </DropdownMenu.Label>
            {items.map((item) => (
              <DropdownMenu.Item key={item.label} className="menu-item" onSelect={item.run}>
                {item.label}
              </DropdownMenu.Item>
            ))}
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
      {dialog === "settings" && <SettingsDialog onClose={() => setDialog(undefined)} />}
      {dialog === "password" && <PasswordDialog onClose={() => setDialog(undefined)} />}
    </>
  );
}
