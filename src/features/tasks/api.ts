import { api } from "@/lib/api";
import type { TaskCreate, TaskPatch } from "@/shared/schemas";
import type { Task, TaskDetail } from "@/shared/types";

export const tasksApi = {
  list: (params: Parameters<typeof api.get>[1]) => api.get<Task[]>("/api/tasks", params),
  get: (id: number) => api.get<TaskDetail>(`/api/tasks/${id}`),
  create: (input: TaskCreate) => api.post("/api/tasks", input),
  update: (id: number, patch: TaskPatch) => api.patch(`/api/tasks/${id}`, patch),
  remove: (id: number) => api.delete(`/api/tasks/${id}`),
  archiveDone: (taskIds: number[]) => api.post("/api/tasks/archive-done", { taskIds }),
};
