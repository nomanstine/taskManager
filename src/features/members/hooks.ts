"use client";

import { useQuery } from "@tanstack/react-query";
import { useAction } from "@/hooks/use-action";
import { api } from "@/lib/api";
import type { InviteLink, Member } from "@/shared/types";

export const useMembers = () => useQuery({ queryKey: ["members"], queryFn: () => api.get<Member[]>("/api/members") });

export const useInviteMember = () =>
  useAction((input: { name: string; email: string }) => api.post<InviteLink>("/api/members", input));
export const useRenewInvite = () => useAction((id: number) => api.post<InviteLink>(`/api/members/${id}/invite`));
export const useCancelInvite = () => useAction((id: number) => api.delete(`/api/members/${id}`));
