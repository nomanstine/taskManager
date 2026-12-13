"use client";

import { useQuery } from "@tanstack/react-query";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api";
import type { Project } from "@/shared/types";

export const useProjects = () => useQuery({ queryKey: ["projects"], queryFn: () => api.get<Project[]>("/api/projects") });

/** Projects still in use: what the sidebar and the project pickers offer. */
export const useActiveProjects = () => {
  const query = useProjects();
  return { ...query, data: query.data?.filter((project) => !project.archived) };
};

export const useCreateProject = () => useAction((name: string) => api.post<{ id: number }>("/api/projects", { name }));
export const useRenameProject = () =>
  useAction(({ id, name }: { id: number; name: string }) => api.patch(`/api/projects/${id}`, { name }));
export const useArchiveProject = () =>
  useAction(({ id, archived }: { id: number; archived: boolean }) => api.patch(`/api/projects/${id}`, { archived }));
export const useDeleteProject = () => useAction((id: number) => api.delete(`/api/projects/${id}`));
