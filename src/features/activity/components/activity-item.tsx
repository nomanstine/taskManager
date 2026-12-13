import { Button } from "@/components/ui/button";
import { daysLabel, formatDay, formatTime } from "@/lib/format";
import { t, type MessageKey } from "@/lib/i18n";
import type { ActivityEntry } from "@/shared/types";

/** Turns a stored value into what a person reads. */
function show(field: string, value: unknown): string {
  if (value === null || value === "") return t(field === "assigneeId" ? "common.unassigned" : "common.none");
  if (field === "status" || field === "priority" || field === "theme") return t(`${field}.${value}` as MessageKey);
  if (field === "dueDate") return formatDay(String(value));
  if (field === "days") return daysLabel(Number(value));
  return String(value);
}

function detailOf({ action, details }: ActivityEntry) {
  const change = (field: string) => t("activity.change", { from: show(field, details.from), to: show(field, details.to) });
  switch (action) {
    case "task.updated":
      return change(String(details.field));
    case "comment.edited":
    case "project.renamed":
      return change("text");
    case "account.theme_changed":
      return change("theme");
    case "account.auto_archive_changed":
      return change("days");
    default:
      return String(details.body ?? details.titles ?? details.email ?? "");
  }
}

export function ActivityItem({ entry, onOpenTask }: { entry: ActivityEntry; onOpenTask?: (id: number) => void }) {
  const field = entry.details.field ? t(`fields.${entry.details.field}` as MessageKey).toLowerCase() : "";
  const detail = detailOf(entry);
  return (
    <div className="event">
      <p className="text-body">
        <strong className="text-strong">{entry.actorName ?? t("activity.auto")}</strong>{" "}
        {t(`activity.actions.${entry.action}` as MessageKey, { ...entry.details, field })}
      </p>
      {detail && <p className="text-caption">{detail}</p>}
      <div className="meta">
        <time>{formatTime(entry.createdAt)}</time>
        {onOpenTask && entry.taskId && entry.taskExists && (
          <Button variant="ghost" size="sm" className="text-link" onClick={() => onOpenTask(entry.taskId!)}>
            {t("actions.openTask")}
          </Button>
        )}
      </div>
    </div>
  );
}
