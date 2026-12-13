"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo } from "react";
import { withQuery } from "@/lib/api";
import { ACTIVITY_TYPES, PRIORITIES } from "@/shared/constants";

export type Filters = {
  project?: number;
  member?: number;
  priority?: (typeof PRIORITIES)[number];
  type?: (typeof ACTIVITY_TYPES)[number];
  q?: string;
  task?: number;
};

/** Filters and the open task live in the URL, so a view can be bookmarked or shared. */
export function useFilters() {
  const params = useSearchParams();
  const pathname = usePathname();
  const router = useRouter();

  const filters = useMemo<Filters>(() => {
    const number = (key: string) => Number(params.get(key)) || undefined;
    return {
      project: number("project"),
      member: number("member"),
      priority: PRIORITIES.find((p) => p === params.get("priority")),
      type: ACTIVITY_TYPES.find((type) => type === params.get("type")),
      q: params.get("q") ?? undefined,
      task: number("task"),
    };
  }, [params]);

  const setFilters = useCallback(
    (patch: Filters, path = pathname) => router.replace(withQuery(path, { ...filters, ...patch }), { scroll: false }),
    [filters, pathname, router],
  );

  return { filters, setFilters };
}
