import { and, eq, gt, ne } from "drizzle-orm";
import { cookies } from "next/headers";
import { SESSION_DAYS } from "@/shared/constants";
import type { CurrentMember } from "@/shared/types";
import { hashToken, newToken } from "./crypto";
import { db, type Executor } from "./db";
import { members, sessions } from "./schema";

const COOKIE = "session";

export async function startSession(tx: Executor, memberId: number) {
  const token = newToken();
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 864e5);
  await tx.insert(sessions).values({ tokenHash: hashToken(token), memberId, expiresAt });
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false",
    path: "/",
    expires: expiresAt,
  });
}

export async function endSession() {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (token) await db().delete(sessions).where(eq(sessions.tokenHash, hashToken(token)));
  store.delete(COOKIE);
}

/** Signs the member out everywhere except the browser making this request. */
export async function endOtherSessions(tx: Executor, memberId: number) {
  const token = (await cookies()).get(COOKIE)?.value ?? "";
  await tx.delete(sessions).where(and(eq(sessions.memberId, memberId), ne(sessions.tokenHash, hashToken(token))));
}

export async function currentMember(): Promise<CurrentMember | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [member] = await db()
    .select({ id: members.id, name: members.name, email: members.email, theme: members.theme, photo: members.photoUrl })
    .from(sessions)
    .innerJoin(members, eq(members.id, sessions.memberId))
    .where(and(eq(sessions.tokenHash, hashToken(token)), gt(sessions.expiresAt, new Date())));
  return member ?? null;
}
