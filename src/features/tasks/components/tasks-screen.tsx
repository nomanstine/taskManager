"use client";

import { Button } from "@/components/ui/button";
import { ArchivedProjects } from "@/features/projects/components/archived-projects";
import { PageHead } from "@/features/projects/components/page-head";
import { useProjects } from "@/features/projects/hooks";
import { useFilters } from "@/hooks/use-filters";
import { t } from "@/lib/i18n";
import { useArchiveDone, useTasks, useUpdateTask } from "../hooks";
import { BoardView } from "./board-view";
import { FiltersBar } from "./filters-bar";
import { ArchivedView, ListView } from "./list-view";

export function TasksScreen({ view }: { view: "board" | "list" | "archived" }) {
  const { filters, setFilters } = useFilters();
  const archived = view === "archived";
  const query = useTasks(filters, archived);
  const update = useUpdateTask();
  const archiveDone = useArchiveDone();
  const projects = useProjects().data ?? [];
  // listed on the Archived tab while no single project is selected
  const archivedProjects = archived && !filters.project ? projects.filter((project) => project.archived) : [];

  const tasks = query.data ?? [];
  const done = archived ? [] : tasks.filter((task) => task.status === "done");
  const shared = { tasks, showProject: !filters.project, onOpen: (task: number) => setFilters({ task }) };

  return (
    <>
      <PageHead>
        {done.length > 0 && (
          <Button size="sm" onClick={() => archiveDone.mutate(done.map((task) => task.id))} disabled={archiveDone.isPending}>
            {t("tasks.archiveDone", { count: done.length })}
          </Button>
        )}
      </PageHead>
      <FiltersBar view="tasks" count={tasks.length} />
      {archivedProjects.length > 0 && <ArchivedProjects projects={archivedProjects} />}
      {query.isPending ? (
        <p className="text-caption">{t("common.loading")}</p>
      ) : view === "board" ? (
        <BoardView {...shared} />
      ) : view === "list" ? (
        <ListView {...shared} />
      ) : (
        <ArchivedView {...shared} onRestore={(id) => update.mutate({ id, patch: { archived: false } })} />
      )}
    </>
  );
}
