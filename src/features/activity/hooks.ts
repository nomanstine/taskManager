"use client";

import { useInfiniteQuery } from "@tanstack/react-query";
import type { Filters } from "@/hooks/use-filters";
import { api } from "@/lib/api";
import type { ActivityPage } from "@/shared/types";

export function useActivity({ project, member, type, task }: Filters) {
  const params = { project, member, type, task };
  return useInfiniteQuery({
    queryKey: ["activity", params],
    queryFn: ({ pageParam }) => api.get<ActivityPage>("/api/activity", { ...params, cursor: pageParam }),
    initialPageParam: 0,
    getNextPageParam: (page) => page.nextCursor ?? undefined,
    refetchInterval: 15_000,
  });
}
