// Demo data for local development only. Every demo member has the password in seed-data.json.
import { hashPassword } from "../src/server/crypto.ts";
import { db } from "../src/server/db.ts";
import { activityLog, members, projects, taskAssignees, tasks } from "../src/server/schema.ts";
import type { Priority, Status } from "../src/shared/types.ts";
import data from "./seed-data.json" with { type: "json" };

if (await db().$count(members)) throw new Error("The database already has members; seed only runs on an empty one.");

const passwordHash = await hashPassword(data.password);
await db().transaction(async (tx) => {
  const memberRows = await tx
    .insert(members)
    .values(data.members.map((name) => ({ name, email: `${name.toLowerCase()}@example.com`, passwordHash })))
    .returning();
  const memberId = (name: string) => memberRows.find((row) => row.name === name)!.id;
  const projectRows = await tx
    .insert(projects)
    .values(data.projects.map((name) => ({ name, createdBy: memberRows[0].id })))
    .returning();

  for (const { project, assignee, creator, dueIn, status, priority, title, description } of data.tasks) {
    const projectId = projectRows.find((row) => row.name === project)!.id;
    const [task] = await tx
      .insert(tasks)
      .values({
        projectId,
        title,
        description,
        status: status as Status,
        priority: priority as Priority,
        dueDate: new Date(Date.now() + dueIn * 864e5).toISOString().slice(0, 10),
        createdBy: memberId(creator),
        doneAt: status === "done" ? new Date() : null,
      })
      .returning({ id: tasks.id });
    await tx.insert(taskAssignees).values({ taskId: task.id, memberId: memberId(assignee) });
    await tx.insert(activityLog).values({
      actorId: memberId(creator),
      type: "task",
      action: "task.created",
      taskId: task.id,
      projectIds: [projectId],
      details: { title },
    });
  }
});
console.log(`Seeded. Sign in with ${data.members[0].toLowerCase()}@example.com / ${data.password}`);
await db().$client.end();
