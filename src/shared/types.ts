import type { ACTIVITY_TYPES, PRIORITIES, STATUSES, THEMES } from "./constants";

export type Status = (typeof STATUSES)[number];
export type Priority = (typeof PRIORITIES)[number];
export type Theme = (typeof THEMES)[number];
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

/** A member as shown beside a task or comment. */
export type Person = { id: number; name: string; photo: string | null };
export type Member = Person & { email: string; joined: boolean };
export type CurrentMember = Person & { email: string; theme: Theme };
export type Session = { member: CurrentMember; settings: { autoArchiveDays: number }; googlePhoto: boolean };
export type Project = { id: number; name: string; archived: boolean; openCount: number; taskCount: number };

export type Task = {
  id: number;
  projectId: number;
  projectName: string;
  title: string;
  description: string;
  status: Status;
  priority: Priority;
  dueDate: string | null;
  assignees: Person[];
  archived: boolean;
  projectArchived: boolean;
  commentCount: number;
};

export type Comment = {
  id: number;
  authorId: number;
  authorName: string;
  authorPhoto: string | null;
  body: string;
  createdAt: string;
  editedAt: string | null;
};

export type TaskDetail = Task & { comments: Comment[] };

export type ActivityEntry = {
  id: number;
  type: ActivityType;
  action: string;
  actorName: string | null;
  taskId: number | null;
  taskExists: boolean;
  details: Record<string, string | number | null>;
  createdAt: string;
};

export type ActivityPage = { items: ActivityEntry[]; nextCursor: number | null; total: number };
export type InviteLink = { member: Member; url: string; mailed: boolean };
