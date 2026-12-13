import { and, eq, ilike, isNotNull, isNull, lte, or, sql } from "drizzle-orm";
import type { TaskCreate, TaskPatch } from "@/shared/schemas";
import type { CurrentMember, Priority, Task, TaskDetail } from "@/shared/types";
import { logActivity } from "../activity";
import { db, type Executor, type Tx } from "../db";
import { ApiError, notFound } from "../errors";
import { comments, members, projects, settings, tasks } from "../schema";

export type TaskFilters = {
  id?: number;
  projectId?: number;
  assigneeId?: number;
  priority?: Priority;
  search?: string;
  archived?: boolean;
};

/** Done tasks older than the workspace setting move to the archive. Runs when tasks are read. */
export async function autoArchive() {
  await db().transaction(async (tx) => {
    const [{ days }] = await tx.select({ days: settings.autoArchiveDays }).from(settings);
    if (!days) return;
    const cutoff = new Date(Date.now() - days * 864e5);
    const archived = await tx
      .update(tasks)
      .set({ archivedAt: new Date() })
      .where(and(eq(tasks.status, "done"), isNull(tasks.archivedAt), lte(tasks.doneAt, cutoff)))
      .returning({ id: tasks.id, projectId: tasks.projectId, title: tasks.title });
    for (const task of archived) {
      await logActivity(tx, {
        actorId: null,
        action: "task.auto_archived",
        taskId: task.id,
        projectIds: [task.projectId],
        details: { title: task.title, count: days },
      });
    }
  });
}

export function listTasks(filters: TaskFilters, tx: Executor = db()): Promise<Task[]> {
  const { id, projectId, assigneeId, priority, search, archived } = filters;
  const like = `%${search?.replace(/[\\%_]/g, "\\$&")}%`;
  return tx
    .select({
      id: tasks.id,
      projectId: tasks.projectId,
      projectName: projects.name,
      title: tasks.title,
      description: tasks.description,
      status: tasks.status,
      priority: tasks.priority,
      dueDate: tasks.dueDate,
      assigneeId: tasks.assigneeId,
      assigneeName: members.name,
      archived: sql<boolean>`${tasks.archivedAt} is not null`,
      commentCount: sql`(select count(*) from ${comments} where ${comments.taskId} = ${tasks.id})`.mapWith(Number),
    })
    .from(tasks)
    .innerJoin(projects, eq(projects.id, tasks.projectId))
    .leftJoin(members, eq(members.id, tasks.assigneeId))
    .where(
      and(
        id ? eq(tasks.id, id) : undefined,
        projectId ? eq(tasks.projectId, projectId) : undefined,
        assigneeId ? eq(tasks.assigneeId, assigneeId) : undefined,
        priority ? eq(tasks.priority, priority) : undefined,
        search ? or(ilike(tasks.title, like), ilike(tasks.description, like)) : undefined,
        archived === undefined ? undefined : archived ? isNotNull(tasks.archivedAt) : isNull(tasks.archivedAt),
      ),
    )
    .orderBy(tasks.id);
}

export async function getTask(id: number): Promise<TaskDetail> {
  const [task] = await listTasks({ id });
  if (!task) throw notFound();
  const rows = await db()
    .select({
      id: comments.id,
      authorId: comments.authorId,
      authorName: members.name,
      body: comments.body,
      createdAt: comments.createdAt,
      editedAt: comments.editedAt,
    })
    .from(comments)
    .innerJoin(members, eq(members.id, comments.authorId))
    .where(eq(comments.taskId, id))
    .orderBy(comments.createdAt, comments.id);
  return {
    ...task,
    comments: rows.map((row) => ({
      ...row,
      createdAt: row.createdAt.toISOString(),
      editedAt: row.editedAt?.toISOString() ?? null,
    })),
  };
}

export async function lockTask(tx: Tx, id: number) {
  await tx.select({ id: tasks.id }).from(tasks).where(eq(tasks.id, id)).for("update");
  const [task] = await listTasks({ id }, tx);
  if (!task) throw notFound();
  return task;
}

/** Name of a referenced row, or a 400 if the id does not exist. */
async function nameOf(tx: Tx, table: typeof members | typeof projects, id: number | null) {
  if (id === null) return null;
  const [row] = await tx.select({ name: table.name }).from(table).where(eq(table.id, id));
  if (!row) throw new ApiError(400, "invalid");
  return row.name;
}

export function createTask(member: CurrentMember, input: TaskCreate) {
  return db().transaction(async (tx) => {
    await nameOf(tx, projects, input.projectId);
    await nameOf(tx, members, input.assigneeId);
    const [task] = await tx.insert(tasks).values({ ...input, createdBy: member.id }).returning({ id: tasks.id });
    await logActivity(tx, {
      actorId: member.id,
      action: "task.created",
      taskId: task.id,
      projectIds: [input.projectId],
      details: { title: input.title },
    });
    return task;
  });
}

const FIELDS = ["title", "description", "status", "priority", "dueDate", "assigneeId", "projectId"] as const;

export function updateTask(member: CurrentMember, id: number, patch: TaskPatch) {
  return db().transaction(async (tx) => {
    let task = await lockTask(tx, id);

    for (const field of FIELDS) {
      const value = patch[field];
      if (value === undefined || value === task[field]) continue;

      let from = task[field] === null ? null : String(task[field]);
      let to = value === null ? null : String(value);
      if (field === "assigneeId") {
        from = task.assigneeName;
        to = await nameOf(tx, members, value as number | null);
      }
      if (field === "projectId") {
        from = task.projectName;
        to = await nameOf(tx, projects, value as number);
      }

      await tx
        .update(tasks)
        .set({
          [field]: value,
          ...(field === "status" ? { doneAt: value === "done" ? new Date() : null } : {}),
          updatedAt: new Date(),
        })
        .where(eq(tasks.id, id));

      const projectIds = field === "projectId" ? [task.projectId, value as number] : [task.projectId];
      task = await lockTask(tx, id);
      await logActivity(tx, {
        actorId: member.id,
        action: "task.updated",
        taskId: id,
        projectIds,
        details: { title: task.title, field, from, to },
      });
    }

    if (patch.archived !== undefined && patch.archived !== task.archived) await setArchived(tx, member, task, patch.archived);
  });
}

async function setArchived(tx: Tx, member: CurrentMember, task: Task, archived: boolean) {
  await tx
    .update(tasks)
    .set({
      archivedAt: archived ? new Date() : null,
      // restoring a done task restarts its auto-archive clock
      ...(!archived && task.status === "done" ? { doneAt: new Date() } : {}),
    })
    .where(eq(tasks.id, task.id));
  await logActivity(tx, {
    actorId: member.id,
    action: archived ? "task.archived" : "task.restored",
    taskId: task.id,
    projectIds: [task.projectId],
    details: { title: task.title },
  });
}

export function archiveDone(member: CurrentMember, taskIds: number[]) {
  return db().transaction(async (tx) => {
    for (const id of taskIds) {
      const task = await lockTask(tx, id);
      if (task.status === "done" && !task.archived) await setArchived(tx, member, task, true);
    }
  });
}

export function deleteTask(member: CurrentMember, id: number) {
  return db().transaction(async (tx) => {
    const task = await lockTask(tx, id);
    await tx.delete(tasks).where(eq(tasks.id, id));
    await logActivity(tx, {
      actorId: member.id,
      action: "task.deleted",
      taskId: id,
      projectIds: [task.projectId],
      details: { title: task.title },
    });
  });
}
