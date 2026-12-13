// The database, defined once. `npm run db:generate` turns changes here into migrations.
import { sql, type AnyColumn } from "drizzle-orm";
import {
  boolean, check, date, index, integer, jsonb, pgTable, primaryKey, text, timestamp, uniqueIndex, type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { ACTIVITY_TYPES, PRIORITIES, STATUSES, THEMES } from "../shared/constants.ts";

const id = () => integer().primaryKey().generatedAlwaysAsIdentity();
const time = () => timestamp({ withTimezone: true });
const createdAt = () => time().notNull().defaultNow();
const oneOf = (column: AnyColumn, values: readonly string[]) =>
  sql`${column} in (${sql.raw(values.map((value) => `'${value}'`).join(", "))})`;

/** No roles: every member has the same rights. */
export const members = pgTable(
  "members",
  {
    id: id(),
    name: text().notNull(),
    email: text().notNull(),
    passwordHash: text(), // argon2id; null until the invite link is used
    theme: text({ enum: THEMES }).notNull().default("auto"),
    photoUrl: text(), // from Google, if the member connected it
    invitedBy: integer().references((): AnyPgColumn => members.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [
    uniqueIndex("members_name_key").on(sql`lower(${t.name})`),
    uniqueIndex("members_email_key").on(sql`lower(${t.email})`),
    check("members_theme_check", oneOf(t.theme, THEMES)),
  ],
);

/** One-time link for setting a password: an invite, or a reset for someone who has joined. Only the token hash is kept. */
export const invites = pgTable(
  "invites",
  {
    id: id(),
    memberId: integer().notNull().references(() => members.id, { onDelete: "cascade" }),
    tokenHash: text().notNull().unique(),
    expiresAt: time().notNull(),
    usedAt: time(),
  },
  (t) => [index("invites_member_idx").on(t.memberId)],
);

export const sessions = pgTable(
  "sessions",
  {
    tokenHash: text().primaryKey(),
    memberId: integer().notNull().references(() => members.id, { onDelete: "cascade" }),
    expiresAt: time().notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("sessions_member_idx").on(t.memberId)],
);

/** Wrong password count. In the database so it holds across serverless instances. */
export const signInAttempts = pgTable("sign_in_attempts", {
  email: text().primaryKey(),
  count: integer().notNull(),
  resetAt: time().notNull(),
});

/** Settings shared by the whole workspace: exactly one row. */
export const settings = pgTable(
  "settings",
  {
    id: boolean().notNull().default(true),
    autoArchiveDays: integer().notNull().default(7), // 0 = never
  },
  (t) => [primaryKey({ columns: [t.id] }), check("settings_single_row", sql`${t.id}`)],
);

export const projects = pgTable(
  "projects",
  {
    id: id(),
    name: text().notNull(),
    archivedAt: time(), // its tasks leave the board and list with it
    createdBy: integer().notNull().references(() => members.id),
    createdAt: createdAt(),
  },
  (t) => [uniqueIndex("projects_name_key").on(sql`lower(${t.name})`)],
);

export const tasks = pgTable(
  "tasks",
  {
    id: id(),
    projectId: integer().notNull().references(() => projects.id, { onDelete: "cascade" }),
    title: text().notNull(),
    description: text().notNull().default(""),
    status: text({ enum: STATUSES }).notNull().default("todo"),
    priority: text({ enum: PRIORITIES }).notNull().default("medium"),
    dueDate: date({ mode: "string" }),
    doneAt: time(), // starts the auto-archive clock
    archivedAt: time(),
    createdBy: integer().notNull().references(() => members.id),
    createdAt: createdAt(),
    updatedAt: createdAt(),
  },
  (t) => [
    index("tasks_project_idx").on(t.projectId, t.status),
    check("tasks_status_check", oneOf(t.status, STATUSES)),
    check("tasks_priority_check", oneOf(t.priority, PRIORITIES)),
    check("tasks_done_at_check", sql`(${t.status} = 'done') = (${t.doneAt} is not null)`),
  ],
);

export const taskAssignees = pgTable(
  "task_assignees",
  {
    taskId: integer().notNull().references(() => tasks.id, { onDelete: "cascade" }),
    memberId: integer().notNull().references(() => members.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.taskId, t.memberId] }), index("task_assignees_member_idx").on(t.memberId)],
);

/** Only the author may edit or delete a comment (enforced in the service). */
export const comments = pgTable(
  "comments",
  {
    id: id(),
    taskId: integer().notNull().references(() => tasks.id, { onDelete: "cascade" }),
    authorId: integer().notNull().references(() => members.id),
    body: text().notNull(),
    createdAt: createdAt(),
    editedAt: time(),
  },
  (t) => [index("comments_task_idx").on(t.taskId, t.createdAt)],
);

/**
 * Append-only history (a trigger rejects changes). taskId and projectIds are not
 * foreign keys, so entries survive when a task or project is deleted.
 */
export const activityLog = pgTable(
  "activity_log",
  {
    id: id(),
    actorId: integer().references(() => members.id), // null = automatic
    type: text({ enum: ACTIVITY_TYPES }).notNull(),
    action: text().notNull(),
    taskId: integer(),
    projectIds: integer().array().notNull().default(sql`'{}'`),
    details: jsonb().$type<Record<string, string | number | null>>().notNull().default({}),
    createdAt: createdAt(),
  },
  (t) => [
    index("activity_actor_idx").on(t.actorId),
    index("activity_task_idx").on(t.taskId),
    index("activity_project_idx").using("gin", t.projectIds),
    check("activity_type_check", oneOf(t.type, ACTIVITY_TYPES)),
  ],
);
