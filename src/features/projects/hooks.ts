"use client";

import { useQuery } from "@tanstack/react-query";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api";
import type { Project } from "@/shared/types";

export const useProjects = () => useQuery({ queryKey: ["projects"], queryFn: () => api.get<Project[]>("/api/projects") });

export const useCreateProject = () => useAction((name: string) => api.post<{ id: number }>("/api/projects", { name }));
export const useRenameProject = () =>
  useAction(({ id, name }: { id: number; name: string }) => api.patch(`/api/projects/${id}`, { name }));
export const useDeleteProject = () => useAction((id: number) => api.delete(`/api/projects/${id}`));
