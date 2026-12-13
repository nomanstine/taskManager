"use client";

import { Archive, ArchiveRestore, Pencil, Trash2 } from "lucide-react";
import { useState, type ReactNode } from "react";
import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog";
import { NameDialog } from "@/components/name-dialog";
import { Button } from "@/components/ui/button";
import { useFilters } from "@/hooks/use-filters";
import { t, tn } from "@/lib/i18n";
import { useArchiveProject, useDeleteProject, useProjects, useRenameProject } from "../hooks";

/** Project name with its rename, archive and delete buttons. */
export function PageHead({ children }: { children?: ReactNode }) {
  const { filters, setFilters } = useFilters();
  const project = useProjects().data?.find((p) => p.id === filters.project);
  const rename = useRenameProject();
  const remove = useDeleteProject();
  const archive = useArchiveProject();
  const [dialog, setDialog] = useState<"rename" | "delete">();
  const close = () => setDialog(undefined);
  const archiveLabel = t(project?.archived ? "projects.restore" : "projects.archive");

  // archiving can be undone, so it asks nothing and leaves the project's pages
  const toggleArchive = async () => {
    if (!project) return;
    await archive.mutateAsync({ id: project.id, archived: !project.archived }).then(
      () => !project.archived && setFilters({ project: undefined }),
      () => {},
    );
  };

  return (
    <div className="page-head">
      <h1 className="text-title">{project?.name ?? t("projects.all")}</h1>
      {project?.archived && <span className="tag">{t("projects.archivedTag")}</span>}
      {project && (
        <>
          <Button size="icon" title={t("projects.rename")} aria-label={t("projects.rename")} onClick={() => setDialog("rename")}>
            <Pencil />
          </Button>
          <Button size="icon" title={archiveLabel} aria-label={archiveLabel} onClick={toggleArchive} disabled={archive.isPending}>
            {project.archived ? <ArchiveRestore /> : <Archive />}
          </Button>
          <Button size="icon" variant="danger" title={t("projects.delete")} aria-label={t("projects.delete")} onClick={() => setDialog("delete")}>
            <Trash2 />
          </Button>
        </>
      )}
      {children}

      {project && dialog === "rename" && (
        <NameDialog
          title={t("projects.rename")}
          initial={project.name}
          onClose={close}
          onSubmit={(name) => rename.mutateAsync({ id: project.id, name })}
        />
      )}
      {project && dialog === "delete" && (
        <ConfirmDeleteDialog
          title={t("projects.delete")}
          warning={tn("projects.deleteWarning", project.taskCount)}
          word={project.name}
          onClose={close}
          onConfirm={async () => {
            await remove.mutateAsync(project.id);
            setFilters({ project: undefined });
          }}
        />
      )}
    </div>
  );
}
