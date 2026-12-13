import { eq, sql } from "drizzle-orm";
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

export function renameProject(member: CurrentMember, id: number, name: string) {
  return db().transaction(async (tx) => {
    const project = await findProject(tx, id);
    if (project.name === name) return;
    await tx.update(projects).set({ name }).where(eq(projects.id, id));
    await logActivity(tx, {
      actorId: member.id,
      action: "project.renamed",
      projectIds: [id],
      details: { from: project.name, to: name },
    });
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
