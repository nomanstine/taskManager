import { MessageSquare } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { formatDay, today } from "@/lib/format";
import { t } from "@/lib/i18n";
import type { Priority, Task } from "@/shared/types";

const PRIORITY_CLASS: Record<Priority, string> = { high: "pill pill-high", medium: "pill pill-medium", low: "pill pill-low" };

export const PriorityPill = ({ priority }: { priority: Priority }) => (
  <span className={PRIORITY_CLASS[priority]}>{t(`priority.${priority}`)}</span>
);

export const DueDate = ({ task }: { task: Task }) => (
  <span className={task.dueDate && task.dueDate < today() && task.status !== "done" ? "overdue" : undefined}>
    {task.dueDate ? formatDay(task.dueDate) : t("common.noDate")}
  </span>
);

export const Owner = ({ name }: { name: string | null }) => (
  <span className="owner">
    <Avatar name={name} />
    <span>{name ?? t("common.unassigned")}</span>
  </span>
);

export const CommentCount = ({ count }: { count: number }) =>
  count ? (
    <span className="owner">
      <MessageSquare aria-hidden />
      {count}
    </span>
  ) : null;
