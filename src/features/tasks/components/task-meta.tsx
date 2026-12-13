import { MessageSquare } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { formatDay, today } from "@/lib/format";
import { t } from "@/lib/i18n";
import { ASSIGNEES_SHOWN } from "@/shared/constants";
import type { Person, Priority, Task } from "@/shared/types";

const PRIORITY_CLASS: Record<Priority, string> = { high: "pill pill-high", medium: "pill pill-medium", low: "pill pill-low" };

export const PriorityPill = ({ priority }: { priority: Priority }) => (
  <span className={PRIORITY_CLASS[priority]}>{t(`priority.${priority}`)}</span>
);

export const DueDate = ({ task }: { task: Task }) => (
  <span className={task.dueDate && task.dueDate < today() && task.status !== "done" ? "overdue" : undefined}>
    {task.dueDate ? formatDay(task.dueDate) : t("common.noDate")}
  </span>
);

/** Who the task is assigned to: up to two faces, then "+2". A single person is also named. */
export function Assignees({ people }: { people: Person[] }) {
  const names = people.map((person) => person.name).join(", ");
  const more = people.length - ASSIGNEES_SHOWN;
  return (
    <span className="owner" title={names}>
      <span className="avatar-stack">
        {people.slice(0, ASSIGNEES_SHOWN).map((person) => (
          <Avatar key={person.id} name={person.name} photo={person.photo} />
        ))}
        {more > 0 && <span className="avatar">{t("tasks.more", { count: more })}</span>}
        {!people.length && <Avatar />}
      </span>
      {people.length > 1 ? <span className="sr-only">{names}</span> : <span>{names || t("common.unassigned")}</span>}
    </span>
  );
}

export const CommentCount = ({ count }: { count: number }) =>
  count ? (
    <span className="owner">
      <MessageSquare aria-hidden />
      {count}
    </span>
  ) : null;
