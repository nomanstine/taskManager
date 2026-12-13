import { eq } from "drizzle-orm";
import type { SettingsInput } from "@/shared/schemas";
import type { CurrentMember, Session } from "@/shared/types";
import { logActivity } from "../activity";
import { db } from "../db";
import { googleEnabled } from "../google";
import { members, settings } from "../schema";

export async function getSession(member: CurrentMember): Promise<Session> {
  const [row] = await db().select({ autoArchiveDays: settings.autoArchiveDays }).from(settings);
  return { member, settings: row, googlePhoto: googleEnabled() };
}

export function saveSettings(member: CurrentMember, input: SettingsInput) {
  return db().transaction(async (tx) => {
    const [{ autoArchiveDays }] = await tx.select().from(settings).for("update");
    if (input.theme !== member.theme) {
      await tx.update(members).set({ theme: input.theme }).where(eq(members.id, member.id));
      await logActivity(tx, {
        actorId: member.id,
        action: "account.theme_changed",
        details: { from: member.theme, to: input.theme },
      });
    }
    if (input.autoArchiveDays !== autoArchiveDays) {
      await tx.update(settings).set({ autoArchiveDays: input.autoArchiveDays });
      await logActivity(tx, {
        actorId: member.id,
        action: "account.auto_archive_changed",
        details: { from: autoArchiveDays, to: input.autoArchiveDays },
      });
    }
  });
}
