"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Sidebar } from "@/features/projects/components/sidebar";
import { NewTaskDialog } from "@/features/tasks/components/new-task-dialog";
import { TaskSheet } from "@/features/tasks/components/task-sheet";
import { useFilters } from "@/hooks/use-filters";
import { withQuery } from "@/lib/api";
import { t } from "@/lib/i18n";
import { usePhotoNotice } from "../context";
import { ProfileMenu } from "./profile-menu";

const TABS = ["list", "board", "activity", "archived"] as const;

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { filters, setFilters } = useFilters();
  const [creating, setCreating] = useState(false);
  usePhotoNotice();
  const closeTask = useCallback(() => setFilters({ task: undefined }), [setFilters]);

  return (
    <>
      <header className="header">
        <span className="text-brand">{t("app.name")}</span>
        <nav className="tabs">
          {TABS.map((tab) => (
            <Link
              key={tab}
              className="tab"
              aria-current={pathname === `/${tab}` ? "page" : undefined}
              href={withQuery(`/${tab}`, { project: filters.project, member: filters.member })}
            >
              {t(`tabs.${tab}`)}
            </Link>
          ))}
        </nav>
        <span className="spacer" />
        <Button variant="primary" onClick={() => setCreating(true)}>
          <Plus />
          {t("actions.newTask")}
        </Button>
        <ProfileMenu />
      </header>
      <div className="shell">
        <Sidebar />
        <main className="content">{children}</main>
      </div>
      {creating && <NewTaskDialog onClose={() => setCreating(false)} />}
      {filters.task && <TaskSheet key={filters.task} id={filters.task} onClose={closeTask} />}
    </>
  );
}
