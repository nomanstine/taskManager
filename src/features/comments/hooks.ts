"use client";

import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api";

export const useAddComment = (taskId: number) =>
  useAction((body: string) => api.post(`/api/tasks/${taskId}/comments`, { body }));
export const useEditComment = () =>
  useAction(({ id, body }: { id: number; body: string }) => api.patch(`/api/comments/${id}`, { body }));
export const useDeleteComment = () => useAction((id: number) => api.delete(`/api/comments/${id}`));
