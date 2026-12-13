import { and, arrayContains, desc, eq, lt, sql } from "drizzle-orm";
import { ACTIVITY_PAGE_SIZE } from "@/shared/constants";
import type { ActivityPage, ActivityType } from "@/shared/types";
import { db } from "../db";
import { activityLog, members, tasks } from "../schema";

export type ActivityFilters = {
  projectId?: number;
  actorId?: number;
  taskId?: number;
  type?: ActivityType;
  cursor?: number;
  limit?: number;
};

export async function listActivity(filters: ActivityFilters): Promise<ActivityPage> {
  const { projectId, actorId, taskId, type, cursor, limit = ACTIVITY_PAGE_SIZE } = filters;
  const where = and(
    projectId ? arrayContains(activityLog.projectIds, [projectId]) : undefined,
    actorId ? eq(activityLog.actorId, actorId) : undefined,
    taskId ? eq(activityLog.taskId, taskId) : undefined,
    type ? eq(activityLog.type, type) : undefined,
  );

  const rows = await db()
    .select({
      id: activityLog.id,
      type: activityLog.type,
      action: activityLog.action,
      actorName: members.name,
      taskId: activityLog.taskId,
      taskExists: sql<boolean>`${tasks.id} is not null`,
      details: activityLog.details,
      createdAt: activityLog.createdAt,
    })
    .from(activityLog)
    .leftJoin(members, eq(members.id, activityLog.actorId))
    .leftJoin(tasks, eq(tasks.id, activityLog.taskId))
    .where(and(where, cursor ? lt(activityLog.id, cursor) : undefined))
    .orderBy(desc(activityLog.id))
    .limit(limit + 1);
  const total = await db().$count(activityLog, where);

  const items = rows.slice(0, limit).map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
  return { items, nextCursor: rows.length > limit ? items[items.length - 1].id : null, total };
}
