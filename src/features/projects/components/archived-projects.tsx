"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { withQuery } from "@/lib/api";
import { t, tn } from "@/lib/i18n";
import type { Project } from "@/shared/types";
import { useArchiveProject } from "../hooks";

/** Archived projects, each with a restore button. The name opens its tasks. */
export function ArchivedProjects({ projects }: { projects: Project[] }) {
  const archive = useArchiveProject();

  return (
    <section className="task-group">
      <h2 className="text-heading">{t("projects.archivedHeading")}</h2>
      {projects.map((project) => (
        <div key={project.id} className="row-wrap">
          <Link className="row-plain" href={withQuery("/archived", { project: project.id })}>
            <span className="text-body">{project.name}</span>
            <span className="text-caption">{tn("tasks.count", project.taskCount)}</span>
          </Link>
          <Button onClick={() => archive.mutate({ id: project.id, archived: false })} disabled={archive.isPending}>
            {t("actions.restore")}
          </Button>
        </div>
      ))}
    </section>
  );
}
