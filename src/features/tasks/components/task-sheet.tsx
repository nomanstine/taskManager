"use client";

import { Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { ConfirmDeleteDialog } from "@/components/confirm-delete-dialog";
import { Button } from "@/components/ui/button";
import { Field, Input, NativeSelect, Textarea } from "@/components/ui/form";
import { Sheet } from "@/components/ui/sheet";
import { ActivityItem } from "@/features/activity/components/activity-item";
import { useActivity } from "@/features/activity/hooks";
import { Comments } from "@/features/comments/components/comments";
import { useMembers } from "@/features/members/hooks";
import { useProjects } from "@/features/projects/hooks";
import { ApiClientError } from "@/lib/api";
import { t } from "@/lib/i18n";
import { PRIORITIES, STATUSES } from "@/shared/constants";
import type { TaskPatch } from "@/shared/schemas";
import { useDeleteTask, useTask, useUpdateTask } from "../hooks";

export function TaskSheet({ id, onClose }: { id: number; onClose: () => void }) {
  const { data: task, error } = useTask(id);
  const { data: members = [] } = useMembers();
  const { data: projects = [] } = useProjects();
  const history = useActivity({ task: id });
  const update = useUpdateTask();
  const remove = useDeleteTask();
  const [confirming, setConfirming] = useState(false);

  // deleted elsewhere, or a wrong id in the address bar
  useEffect(() => {
    if (error instanceof ApiClientError && error.status === 404) onClose();
  }, [error, onClose]);

  if (!task) return null;

  const save = <K extends keyof TaskPatch & keyof typeof task>(field: K, value: TaskPatch[K]) => {
    if (value !== task[field]) update.mutate({ id, patch: { [field]: value } });
  };

  return (
    <Sheet
      title={t("tasks.number", { id })}
      onClose={onClose}
      actions={
        <>
          {!task.projectArchived && (
            <Button onClick={() => update.mutate({ id, patch: { archived: !task.archived } })}>
              {t(task.archived ? "actions.restore" : "actions.archive")}
            </Button>
          )}
          <Button size="icon" variant="danger" title={t("tasks.delete")} aria-label={t("tasks.delete")} onClick={() => setConfirming(true)}>
            <Trash2 />
          </Button>
          <Button size="icon" title={t("actions.close")} aria-label={t("actions.close")} onClick={onClose}>
            <X />
          </Button>
        </>
      }
    >
      {/* keyed by the saved value, so changes made by others show up */}
      <Input
        key={`title-${task.title}`}
        className="control-title"
        aria-label={t("fields.title")}
        defaultValue={task.title}
        maxLength={200}
        onBlur={(event) => {
          const title = event.target.value.trim();
          if (title) save("title", title);
          else event.target.value = task.title;
        }}
      />
      {task.projectArchived && <p className="text-caption">{t("tasks.inArchivedProject")}</p>}
      <div className="field-grid">
        <Field label={t("fields.status")}>
          <NativeSelect
            value={task.status}
            onChange={(event) => save("status", STATUSES.find((s) => s === event.target.value))}
            options={STATUSES.map((s) => ({ value: s, label: t(`status.${s}`) }))}
          />
        </Field>
        <Field label={t("fields.priority")}>
          <NativeSelect
            value={task.priority}
            onChange={(event) => save("priority", PRIORITIES.find((p) => p === event.target.value))}
            options={PRIORITIES.map((p) => ({ value: p, label: t(`priority.${p}`) }))}
          />
        </Field>
        <Field label={t("fields.assigneeId")}>
          <NativeSelect
            value={task.assigneeId ?? ""}
            onChange={(event) => save("assigneeId", Number(event.target.value) || null)}
            options={[{ value: "", label: t("common.unassigned") }, ...members.map((m) => ({ value: m.id, label: m.name }))]}
          />
        </Field>
        <Field label={t("fields.projectId")}>
          <NativeSelect
            value={task.projectId}
            onChange={(event) => save("projectId", Number(event.target.value))}
            options={projects
              .filter((p) => !p.archived || p.id === task.projectId)
              .map((p) => ({ value: p.id, label: p.name }))}
          />
        </Field>
        <Field label={t("fields.dueDate")}>
          <Input type="date" value={task.dueDate ?? ""} onChange={(event) => save("dueDate", event.target.value || null)} />
        </Field>
      </div>
      <Field label={t("fields.description")}>
        <Textarea
          key={`description-${task.description}`}
          rows={3}
          maxLength={5000}
          defaultValue={task.description}
          onBlur={(event) => save("description", event.target.value.trim())}
        />
      </Field>

      <Comments taskId={id} comments={task.comments} />

      <h3 className="text-heading">{t("tasks.activity")}</h3>
      <div>
        {history.data?.pages.flatMap((page) => page.items).map((entry) => <ActivityItem key={entry.id} entry={entry} />)}
      </div>
      {history.hasNextPage && (
        <div>
          <Button size="sm" onClick={() => history.fetchNextPage()}>
            {t("actions.loadMore", { count: history.data!.pages[0].total - history.data!.pages.flatMap((p) => p.items).length })}
          </Button>
        </div>
      )}

      {confirming && (
        <ConfirmDeleteDialog
          title={t("tasks.delete")}
          warning={t("tasks.deleteWarning")}
          word={task.title}
          onClose={() => setConfirming(false)}
          onConfirm={async () => {
            await remove.mutateAsync(id);
            onClose();
          }}
        />
      )}
    </Sheet>
  );
}
