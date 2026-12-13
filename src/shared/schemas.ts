import { z } from "zod";
import { PASSWORD_MIN, PRIORITIES, STATUSES, THEMES } from "./constants";

const text = (max: number) => z.string().trim().min(1).max(max);
const id = z.number().int().positive();
const email = z.string().trim().toLowerCase().pipe(z.email());

export const signInSchema = z.object({ email, password: z.string().min(1).max(200) });
export const setPasswordSchema = z.object({ password: z.string().min(PASSWORD_MIN).max(200) });
export const changePasswordSchema = setPasswordSchema.extend({ current: z.string().min(1).max(200) });
export const forgotPasswordSchema = z.object({ email });
export const inviteSchema = z.object({ name: text(40), email });
export const setupSchema = setPasswordSchema.extend({ code: z.string().min(1).max(200), name: text(40), email });
export const projectSchema = z.object({ name: text(80) });
export const projectPatchSchema = z.object({ name: text(80), archived: z.boolean() }).partial();

const taskFields = {
  projectId: id,
  title: text(200),
  description: z.string().trim().max(5000),
  status: z.enum(STATUSES),
  priority: z.enum(PRIORITIES),
  dueDate: z.iso.date().nullable(),
  assigneeIds: z.array(id).max(50),
};

export const taskCreateSchema = z.object(taskFields).omit({ status: true });
export const taskPatchSchema = z.object({ ...taskFields, archived: z.boolean() }).partial();
export const archiveDoneSchema = z.object({ taskIds: z.array(id).min(1).max(500) });
export const commentSchema = z.object({ body: text(5000) });
export const settingsSchema = z.object({
  theme: z.enum(THEMES),
  autoArchiveDays: z.number().int().min(0).max(365),
});

export type TaskCreate = z.infer<typeof taskCreateSchema>;
export type TaskPatch = z.infer<typeof taskPatchSchema>;
export type ProjectPatch = z.infer<typeof projectPatchSchema>;
export type SettingsInput = z.infer<typeof settingsSchema>;
