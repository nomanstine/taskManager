"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useAction } from "@/hooks/use-action";
import type { Filters } from "@/hooks/use-filters";
import type { TaskCreate, TaskPatch } from "@/shared/schemas";
import type { Member, Task, TaskDetail } from "@/shared/types";
import { tasksApi } from "./api";

export function useTasks({ project, member, priority, q }: Filters, archived = false) {
  const params = { project, member, priority, q, archived };
  return useQuery({ queryKey: ["tasks", params], queryFn: () => tasksApi.list(params), refetchInterval: 15_000 });
}

export const useTask = (id?: number) =>
  useQuery({ queryKey: ["task", id], queryFn: () => tasksApi.get(id!), enabled: Boolean(id), refetchInterval: 15_000, meta: { silent: true } });

export const useCreateTask = () => useAction((input: TaskCreate) => tasksApi.create(input));

export function useUpdateTask() {
  const client = useQueryClient();
  return useAction(({ id, patch }: { id: number; patch: TaskPatch }) => tasksApi.update(id, patch), {
    // show a dragged card or a changed field at once
    onMutate: async ({ id, patch }) => {
      await client.cancelQueries({ queryKey: ["tasks"] });
      const { assigneeIds, ...fields } = patch;
      const members = client.getQueryData<Member[]>(["members"]) ?? [];
      const change = { ...fields, ...(assigneeIds && { assignees: members.filter((member) => assigneeIds.includes(member.id)) }) };
      const apply = <T extends Task>(task: T) => (task.id === id ? ({ ...task, ...change } as T) : task);
      client.setQueriesData<Task[]>({ queryKey: ["tasks"] }, (tasks) => tasks?.map(apply));
      client.setQueryData<TaskDetail>(["task", id], (task) => task && apply(task));
    },
  });
}

export const useDeleteTask = () => useAction((id: number) => tasksApi.remove(id));
export const useArchiveDone = () => useAction((taskIds: number[]) => tasksApi.archiveDone(taskIds));

