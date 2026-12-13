import { eq } from "drizzle-orm";
import type { CurrentMember } from "@/shared/types";
import { logActivity } from "../activity";
import { db, type Tx } from "../db";
import { ApiError, notFound } from "../errors";
import { comments } from "../schema";
import { lockTask } from "./tasks";

export function addComment(member: CurrentMember, taskId: number, body: string) {
  return db().transaction(async (tx) => {
    const task = await lockTask(tx, taskId);
    await tx.insert(comments).values({ taskId, authorId: member.id, body });
    await logActivity(tx, {
      actorId: member.id,
      action: "comment.added",
      taskId,
      projectIds: [task.projectId],
      details: { title: task.title, body },
    });
  });
}

/** Only the writer may change or remove a comment. */
async function ownComment(tx: Tx, member: CurrentMember, id: number) {
  const [comment] = await tx.select().from(comments).where(eq(comments.id, id)).for("update");
  if (!comment) throw notFound();
  if (comment.authorId !== member.id) throw new ApiError(403, "forbidden");
  return { ...comment, task: await lockTask(tx, comment.taskId) };
}

export function editComment(member: CurrentMember, id: number, body: string) {
  return db().transaction(async (tx) => {
    const comment = await ownComment(tx, member, id);
    if (comment.body === body) return;
    await tx.update(comments).set({ body, editedAt: new Date() }).where(eq(comments.id, id));
    await logActivity(tx, {
      actorId: member.id,
      action: "comment.edited",
      taskId: comment.taskId,
      projectIds: [comment.task.projectId],
      details: { title: comment.task.title, from: comment.body, to: body },
    });
  });
}

export function deleteComment(member: CurrentMember, id: number) {
  return db().transaction(async (tx) => {
    const comment = await ownComment(tx, member, id);
    await tx.delete(comments).where(eq(comments.id, id));
    await logActivity(tx, {
      actorId: member.id,
      action: "comment.deleted",
      taskId: comment.taskId,
      projectIds: [comment.task.projectId],
      details: { title: comment.task.title, body: comment.body },
    });
  });
}
