import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";
import { STATUSES } from "@/shared/constants";
import type { Task } from "@/shared/types";
import { Assignees, CommentCount, DueDate, PriorityPill } from "./task-meta";

type Props = { tasks: Task[]; showProject: boolean; onOpen: (id: number) => void };

export function TaskRow({ task, showProject, onOpen, showStatus }: Omit<Props, "tasks"> & { task: Task; showStatus?: boolean }) {
  return (
    <button type="button" className="row" onClick={() => onOpen(task.id)}>
      <span className="meta">
        <span className="text-body">{task.title}</span>
        <CommentCount count={task.commentCount} />
      </span>
      <span className="meta row-extra">
        {showProject && <span className="tag">{task.projectName}</span>}
        {showStatus && <span className="tag">{t(`status.${task.status}`)}</span>}
      </span>
      <Assignees people={task.assignees} />
      <PriorityPill priority={task.priority} />
      <span className="row-extra text-caption">
        <DueDate task={task} />
      </span>
    </button>
  );
}

export function ListView({ tasks, showProject, onOpen }: Props) {
  return STATUSES.map((status) => {
    const group = tasks.filter((task) => task.status === status);
    return (
      <section key={status} className="task-group">
        <h2 className="text-heading">
          {t(`status.${status}`)} · {group.length}
        </h2>
        {group.map((task) => (
          <TaskRow key={task.id} task={task} showProject={showProject} onOpen={onOpen} />
        ))}
        {!group.length && <p className="text-caption">{t("tasks.empty")}</p>}
      </section>
    );
  });
}

export function ArchivedView({ tasks, showProject, onOpen, onRestore }: Props & { onRestore: (id: number) => void }) {
  return (
    <div className="task-group">
      <p className="text-caption">{t("tasks.archivedHint")}</p>
      {tasks.map((task) => (
        <div key={task.id} className="row-wrap">
          <TaskRow task={task} showProject={showProject} onOpen={onOpen} showStatus />
          {/* a task in an archived project comes back by restoring the project */}
          {!task.projectArchived && <Button onClick={() => onRestore(task.id)}>{t("actions.restore")}</Button>}
        </div>
      ))}
      {!tasks.length && <p className="text-caption">{t("tasks.archivedEmpty")}</p>}
    </div>
  );
}
