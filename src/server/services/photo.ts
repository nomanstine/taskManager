import { eq } from "drizzle-orm";
import type { CurrentMember } from "@/shared/types";
import { logActivity } from "../activity";
import { db } from "../db";
import { members } from "../schema";

export function setPhoto(member: CurrentMember, photo: string | null) {
  if (photo === member.photo) return Promise.resolve();
  return db().transaction(async (tx) => {
    await tx.update(members).set({ photoUrl: photo }).where(eq(members.id, member.id));
    await logActivity(tx, { actorId: member.id, action: photo ? "account.photo_changed" : "account.photo_removed" });
  });
}
