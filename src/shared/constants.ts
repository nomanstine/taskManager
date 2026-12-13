export const STATUSES = ["todo", "in_progress", "review", "done"] as const;
export const PRIORITIES = ["high", "medium", "low"] as const;
export const THEMES = ["auto", "light", "dark"] as const;
export const ACTIVITY_TYPES = ["task", "comment", "project", "account"] as const;
export const ARCHIVE_DAY_OPTIONS = [1, 7, 14, 30, 0] as const;
export const ACTIVITY_PAGE_SIZE = 50;
export const PASSWORD_MIN = 8;
export const INVITE_DAYS = 7;
export const RESET_HOURS = 1;
export const SESSION_DAYS = 30;
/** Faces shown on a task before the rest become "+2". */
export const ASSIGNEES_SHOWN = 2;
