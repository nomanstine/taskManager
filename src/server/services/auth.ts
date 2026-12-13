import { and, eq, gt, isNull, sql } from "drizzle-orm";
import type { z } from "zod";
import { t } from "@/lib/i18n";
import type { setupSchema } from "@/shared/schemas";
import { INVITE_DAYS, RESET_HOURS } from "@/shared/constants";
import type { CurrentMember, InviteLink, Member } from "@/shared/types";
import { logActivity } from "../activity";
import { hashPassword, hashToken, newToken, verifyPassword } from "../crypto";
import { db, type Executor, type Tx } from "../db";
import { ApiError, notFound } from "../errors";
import { appUrl, sendMail } from "../mail";
import { invites, members, sessions, settings, signInAttempts, taskAssignees, tasks } from "../schema";
import { endOtherSessions, endSession, startSession } from "../session";

const MAX_ATTEMPTS = 5;
const LOCK_MINUTES = 15;

/** Runs a secret check, refusing for a while after too many wrong tries under the same key. */
async function limited(key: string, check: () => Promise<boolean>) {
  const [attempt] = await db().select().from(signInAttempts).where(eq(signInAttempts.email, key));
  const locked = attempt && attempt.resetAt > new Date();
  if (locked && attempt.count >= MAX_ATTEMPTS) throw new ApiError(429, "tooManyAttempts");
  if (await check()) return true;

  const next = { count: locked ? attempt.count + 1 : 1, resetAt: new Date(Date.now() + LOCK_MINUTES * 60e3) };
  await db().insert(signInAttempts).values({ email: key, ...next }).onConflictDoUpdate({ target: signInAttempts.email, set: next });
  return false;
}

const passwordMatches = (email: string, passwordHash: string | null | undefined, password: string) =>
  limited(email, async () => Boolean(passwordHash) && verifyPassword(passwordHash!, password));

/** The first account can be made in the browser while SETUP_CODE is set and nobody exists yet. */
export async function setupOpen(tx: Executor = db()) {
  return Boolean(process.env.SETUP_CODE) && (await tx.$count(members)) === 0;
}

export async function createFirstMember({ code, password, ...input }: z.infer<typeof setupSchema>) {
  if (!(await setupOpen())) throw notFound();
  // no member email can be "setup", so wrong codes are counted apart from wrong passwords
  if (!(await limited("setup", async () => hashToken(code) === hashToken(process.env.SETUP_CODE!)))) {
    throw new ApiError(400, "wrongCode");
  }

  const passwordHash = await hashPassword(password);
  await db().transaction(async (tx) => {
    // locking the single settings row lets only one of two simultaneous requests through
    await tx.select().from(settings).for("update");
    if (!(await setupOpen(tx))) throw notFound();
    const [member] = await tx.insert(members).values({ ...input, passwordHash }).returning({ id: members.id });
    await startSession(tx, member.id);
    await logActivity(tx, { actorId: member.id, action: "account.joined" });
  });
}

export async function signIn(email: string, password: string) {
  const [member] = await db()
    .select({ id: members.id, passwordHash: members.passwordHash })
    .from(members)
    .where(eq(sql`lower(${members.email})`, email));
  if (!(await passwordMatches(email, member?.passwordHash, password)) || !member) {
    throw new ApiError(401, "badCredentials");
  }

  await db().transaction(async (tx) => {
    await tx.delete(signInAttempts).where(eq(signInAttempts.email, email));
    // the password is known after all, so a waiting reset link is no longer needed
    await tx.delete(invites).where(and(eq(invites.memberId, member.id), isNull(invites.usedAt)));
    await startSession(tx, member.id);
    await logActivity(tx, { actorId: member.id, action: "account.signed_in" });
  });
}

export async function changePassword(member: CurrentMember, current: string, password: string) {
  const email = member.email.toLowerCase();
  const [row] = await db().select({ passwordHash: members.passwordHash }).from(members).where(eq(members.id, member.id));
  // not 401: the session is fine, only the typed password is wrong
  if (!(await passwordMatches(email, row?.passwordHash, current))) throw new ApiError(400, "wrongPassword");

  const passwordHash = await hashPassword(password);
  await db().transaction(async (tx) => {
    await tx.update(members).set({ passwordHash }).where(eq(members.id, member.id));
    await tx.delete(signInAttempts).where(eq(signInAttempts.email, email));
    await tx.delete(invites).where(and(eq(invites.memberId, member.id), isNull(invites.usedAt)));
    await endOtherSessions(tx, member.id);
    await logActivity(tx, { actorId: member.id, action: "account.password_changed" });
  });
}

export async function signOut(member: CurrentMember) {
  await logActivity(db(), { actorId: member.id, action: "account.signed_out" });
  await endSession();
}

async function findInvite(tx: Executor, token: string) {
  const [invite] = await tx
    .select({
      id: invites.id,
      memberId: invites.memberId,
      name: members.name,
      email: members.email,
      reset: sql<boolean>`${members.passwordHash} is not null`,
    })
    .from(invites)
    .innerJoin(members, eq(members.id, invites.memberId))
    .where(and(eq(invites.tokenHash, hashToken(token)), isNull(invites.usedAt), gt(invites.expiresAt, new Date())))
    .for("update", { of: invites });
  if (!invite) throw new ApiError(410, "inviteInvalid");
  return invite;
}

export async function readInvite(token: string) {
  const { name, email, reset } = await findInvite(db(), token);
  return { name, email, reset };
}

export async function acceptInvite(token: string, password: string) {
  const passwordHash = await hashPassword(password);
  await db().transaction(async (tx) => {
    const invite = await findInvite(tx, token);
    await tx.update(members).set({ passwordHash }).where(eq(members.id, invite.memberId));
    await tx.update(invites).set({ usedAt: new Date() }).where(eq(invites.id, invite.id));
    if (invite.reset) {
      // whoever knew the old password is signed out, and a lock from wrong tries is lifted
      await tx.delete(sessions).where(eq(sessions.memberId, invite.memberId));
      await tx.delete(signInAttempts).where(eq(signInAttempts.email, invite.email.toLowerCase()));
    }
    await startSession(tx, invite.memberId);
    await logActivity(tx, { actorId: invite.memberId, action: invite.reset ? "account.password_reset" : "account.joined" });
  });
}

const memberColumns = {
  id: members.id,
  name: members.name,
  email: members.email,
  photo: members.photoUrl,
  joined: sql<boolean>`${members.passwordHash} is not null`,
};

export const listMembers = (): Promise<Member[]> => db().select(memberColumns).from(members).orderBy(members.id);

/** A new link replaces any earlier unused one. */
async function createLink(tx: Tx, memberId: number, hours: number) {
  const token = newToken();
  await tx.delete(invites).where(and(eq(invites.memberId, memberId), isNull(invites.usedAt)));
  await tx.insert(invites).values({ memberId, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + hours * 36e5) });
  return `${appUrl()}/invite/${token}`;
}

/** Mails the invite once it is saved. The link is returned too, in case the mail does not arrive. */
async function mailInvite(actor: CurrentMember, { member, url }: { member: Member; url: string }): Promise<InviteLink> {
  const values = { name: member.name, inviter: actor.name, url, days: INVITE_DAYS };
  const mailed = await sendMail({ to: member.email, subject: t("mail.invite.subject", values), text: t("mail.invite.text", values) });
  return { member, url, mailed };
}

export async function inviteMember(actor: CurrentMember, input: { name: string; email: string }) {
  const invite = await db().transaction(async (tx) => {
    const [member] = await tx.insert(members).values({ ...input, invitedBy: actor.id }).returning(memberColumns);
    await logActivity(tx, {
      actorId: actor.id,
      action: "account.invited",
      details: { name: member.name, email: member.email },
    });
    return { member, url: await createLink(tx, member.id, INVITE_DAYS * 24) };
  });
  return mailInvite(actor, invite);
}

/** "Forgot password": a link goes to the member's own email and nowhere else. */
export async function sendPasswordReset(email: string) {
  const reset = await db().transaction(async (tx) => {
    const [member] = await tx
      .select({ id: members.id, name: members.name, passwordHash: members.passwordHash })
      .from(members)
      .where(eq(sql`lower(${members.email})`, email))
      .for("update");
    if (!member?.passwordHash) return null;
    // at most one mail every two minutes, so the form cannot be used to flood an inbox
    const recent = new Date(Date.now() + RESET_HOURS * 36e5 - 120e3);
    const [waiting] = await tx
      .select({ id: invites.id })
      .from(invites)
      .where(and(eq(invites.memberId, member.id), isNull(invites.usedAt), gt(invites.expiresAt, recent)));
    if (waiting) return null;
    return { name: member.name, link: await createLink(tx, member.id, RESET_HOURS) };
  });
  if (!reset) return;
  const values = { name: reset.name, url: reset.link, hours: RESET_HOURS };
  await sendMail({ to: email, subject: t("mail.reset.subject", values), text: t("mail.reset.text", values) });
}

async function findWaiting(tx: Tx, memberId: number): Promise<Member> {
  const [member] = await tx
    .select(memberColumns)
    .from(members)
    .where(and(eq(members.id, memberId), isNull(members.passwordHash)))
    .for("update");
  if (!member) throw notFound();
  return member;
}

export async function renewInvite(actor: CurrentMember, memberId: number) {
  const invite = await db().transaction(async (tx) => {
    const member = await findWaiting(tx, memberId);
    return { member, url: await createLink(tx, member.id, INVITE_DAYS * 24) };
  });
  return mailInvite(actor, invite);
}

export function cancelInvite(actor: CurrentMember, memberId: number) {
  return db().transaction(async (tx) => {
    const member = await findWaiting(tx, memberId);
    // the assignments themselves go with the member row; this is for the log
    const assigned = await tx
      .select({ id: tasks.id, projectId: tasks.projectId, title: tasks.title })
      .from(taskAssignees)
      .innerJoin(tasks, eq(tasks.id, taskAssignees.taskId))
      .where(eq(taskAssignees.memberId, memberId));
    for (const task of assigned) {
      await logActivity(tx, {
        actorId: actor.id,
        action: "task.unassigned",
        taskId: task.id,
        projectIds: [task.projectId],
        details: { title: task.title, name: member.name },
      });
    }
    await tx.delete(members).where(eq(members.id, memberId));
    await logActivity(tx, { actorId: actor.id, action: "account.invite_cancelled", details: { name: member.name } });
  });
}
