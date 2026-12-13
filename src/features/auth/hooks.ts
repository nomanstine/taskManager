"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

// A full page load after signing in or out drops everything cached for the previous member.
const enter = (path: string) => () => window.location.assign(path);

export const useSignIn = () =>
  useMutation({
    mutationFn: (input: { email: string; password: string }) => api.post("/api/auth/sign-in", input),
    onSuccess: enter("/board"),
    meta: { silent: true },
  });

export const useSetup = () =>
  useMutation({
    mutationFn: (input: { code: string; name: string; email: string; password: string }) => api.post("/api/auth/setup", input),
    onSuccess: enter("/board"),
    meta: { silent: true },
  });

export const useForgotPassword = () =>
  useMutation({ mutationFn: (email: string) => api.post("/api/auth/forgot-password", { email }), meta: { silent: true } });

export const useChangePassword = () =>
  useMutation({
    mutationFn: (input: { current: string; password: string }) => api.post("/api/auth/password", input),
    meta: { silent: true },
  });

export const useSignOut = () =>
  useMutation({ mutationFn: () => api.post("/api/auth/sign-out"), onSuccess: enter("/sign-in") });

export const useInvite = (token: string) =>
  useQuery({
    queryKey: ["invite", token],
    queryFn: () => api.get<{ name: string; email: string; reset: boolean }>(`/api/invites/${token}`),
    retry: false,
    meta: { silent: true },
  });

export const useAcceptInvite = (token: string) =>
  useMutation({
    mutationFn: (password: string) => api.post(`/api/invites/${token}`, { password }),
    onSuccess: enter("/board"),
    meta: { silent: true },
  });
