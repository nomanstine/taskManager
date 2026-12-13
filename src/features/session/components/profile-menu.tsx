"use client";

import { DropdownMenu } from "radix-ui";
import { useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useSignOut } from "@/features/auth/hooks";
import { t } from "@/lib/i18n";
import { useSession } from "../context";
import { SettingsDialog } from "./settings-dialog";

export function ProfileMenu() {
  const { member } = useSession();
  const signOut = useSignOut();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const items = [
    { label: t("profile.settings"), run: () => setSettingsOpen(true) },
    { label: t("profile.signOut"), run: () => signOut.mutate() },
  ];

  return (
    <>
      <DropdownMenu.Root modal={false}>
        <DropdownMenu.Trigger asChild>
          <Button size="icon" variant="ghost" aria-label={t("profile.menu")}>
            <Avatar name={member.name} photo={member.photo} />
          </Button>
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content className="menu" align="end" sideOffset={6}>
            <DropdownMenu.Label className="menu-head">
              <Avatar name={member.name} photo={member.photo} />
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
      {settingsOpen && <SettingsDialog onClose={() => setSettingsOpen(false)} />}
    </>
  );
}
