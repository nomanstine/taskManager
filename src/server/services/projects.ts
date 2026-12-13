import { and, eq, isNull, sql } from "drizzle-orm";
import type { ProjectPatch } from "@/shared/schemas";
import type { CurrentMember, Project } from "@/shared/types";
import { logActivity } from "../activity";
import { db, type Tx } from "../db";
import { notFound } from "../errors";
import { projects, tasks } from "../schema";

export const listProjects = (): Promise<Project[]> =>
  db()
    .select({
      id: projects.id,
      name: projects.name,
      archived: sql<boolean>`${projects.archivedAt} is not null`,
      openCount: sql`count(${tasks.id}) filter (where ${tasks.archivedAt} is null and ${tasks.status} <> 'done')`.mapWith(Number),
      taskCount: sql`count(${tasks.id})`.mapWith(Number),
    })
    .from(projects)
    .leftJoin(tasks, eq(tasks.projectId, projects.id))
    .groupBy(projects.id)
    .orderBy(projects.id);

async function findProject(tx: Tx, id: number) {
  const [project] = await tx.select().from(projects).where(eq(projects.id, id)).for("update");
  if (!project) throw notFound();
  return project;
}

export function createProject(member: CurrentMember, name: string) {
  return db().transaction(async (tx) => {
    const [project] = await tx.insert(projects).values({ name, createdBy: member.id }).returning({ id: projects.id });
    await logActivity(tx, { actorId: member.id, action: "project.created", projectIds: [project.id], details: { name } });
    return project;
  });
}

export function updateProject(member: CurrentMember, id: number, { name, archived }: ProjectPatch) {
  return db().transaction(async (tx) => {
    const project = await findProject(tx, id);
    const log = (action: `project.${string}`, details: Record<string, string>) =>
      logActivity(tx, { actorId: member.id, action, projectIds: [id], details });

    if (name !== undefined && name !== project.name) {
      await tx.update(projects).set({ name }).where(eq(projects.id, id));
      await log("project.renamed", { from: project.name, to: name });
    }

    if (archived !== undefined && archived !== Boolean(project.archivedAt)) {
      await tx.update(projects).set({ archivedAt: archived ? new Date() : null }).where(eq(projects.id, id));
      // done tasks get the full auto-archive time again after a restore
      if (!archived) {
        await tx
          .update(tasks)
          .set({ doneAt: new Date() })
          .where(and(eq(tasks.projectId, id), eq(tasks.status, "done"), isNull(tasks.archivedAt)));
      }
      await log(archived ? "project.archived" : "project.restored", { name: name ?? project.name });
    }
  });
}

export function deleteProject(member: CurrentMember, id: number) {
  return db().transaction(async (tx) => {
    const project = await findProject(tx, id);
    const removed = await tx.select({ title: tasks.title }).from(tasks).where(eq(tasks.projectId, id)).orderBy(tasks.id);
    await tx.delete(projects).where(eq(projects.id, id));
    await logActivity(tx, {
      actorId: member.id,
      action: "project.deleted",
      projectIds: [id],
      details: { name: project.name, count: removed.length, titles: removed.map((task) => task.title).join(", ") },
    });
  });
}
