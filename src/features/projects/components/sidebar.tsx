"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { NameDialog } from "@/components/name-dialog";
import { Button } from "@/components/ui/button";
import { InviteDialog } from "@/features/members/components/invite-dialog";
import { useFilters } from "@/hooks/use-filters";
import { withQuery } from "@/lib/api";
import { t } from "@/lib/i18n";
import { useActiveProjects, useCreateProject } from "../hooks";

export function Sidebar() {
  const { filters, setFilters } = useFilters();
  const pathname = usePathname();
  const { data: projects = [] } = useActiveProjects();
  const createProject = useCreateProject();
  const [dialog, setDialog] = useState<"project" | "invite">();

  const items = [
    { id: undefined, name: t("projects.all"), openCount: projects.reduce((sum, p) => sum + p.openCount, 0) },
    ...projects,
  ];

  return (
    <nav className="sidebar" aria-label={t("projects.heading")}>
      <div className="sidebar-head">
        {t("projects.heading")}
        <Button size="icon" aria-label={t("projects.new")} title={t("projects.new")} onClick={() => setDialog("project")}>
          <Plus />
        </Button>
      </div>
      {items.map((project) => (
        <Link
          key={project.id ?? 0}
          className="nav-item"
          aria-current={filters.project === project.id}
          href={withQuery(pathname, { ...filters, project: project.id, task: undefined })}
        >
          <span>{project.name}</span>
          <span className="text-caption">{project.openCount || ""}</span>
        </Link>
      ))}
      <div className="sidebar-foot">
        <Button size="sm" onClick={() => setDialog("invite")}>
          <Plus />
          {t("members.invite")}
        </Button>
      </div>

      {dialog === "project" && (
        <NameDialog
          title={t("projects.new")}
          onClose={() => setDialog(undefined)}
          onSubmit={async (name) => setFilters({ project: (await createProject.mutateAsync(name)).id })}
        />
      )}
      {dialog === "invite" && <InviteDialog onClose={() => setDialog(undefined)} />}
    </nav>
  );
}
