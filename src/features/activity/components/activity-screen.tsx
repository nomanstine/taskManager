"use client";

import { Button } from "@/components/ui/button";
import { PageHead } from "@/features/projects/components/page-head";
import { FiltersBar } from "@/features/tasks/components/filters-bar";
import { useFilters } from "@/hooks/use-filters";
import { formatLongDay } from "@/lib/format";
import { t } from "@/lib/i18n";
import { useActivity } from "../hooks";
import { ActivityItem } from "./activity-item";

export function ActivityScreen() {
  const { filters, setFilters } = useFilters();
  const activity = useActivity({ ...filters, task: undefined });
  const items = activity.data?.pages.flatMap((page) => page.items) ?? [];
  const total = activity.data?.pages[0].total ?? 0;

  return (
    <>
      <PageHead />
      <FiltersBar view="activity" />
      {activity.isPending && <p className="text-caption">{t("common.loading")}</p>}
      {activity.isSuccess && !items.length && <p className="text-caption">{t("activity.empty")}</p>}
      <div>
        {items.map((entry, index) => {
          const day = formatLongDay(entry.createdAt);
          return (
            <div key={entry.id}>
              {(index === 0 || day !== formatLongDay(items[index - 1].createdAt)) && <h2 className="text-heading">{day}</h2>}
              <ActivityItem entry={entry} onOpenTask={(task) => setFilters({ task })} />
            </div>
          );
        })}
      </div>
      {activity.hasNextPage && (
        <div>
          <Button onClick={() => activity.fetchNextPage()} disabled={activity.isFetchingNextPage}>
            {t("actions.loadMore", { count: total - items.length })}
          </Button>
        </div>
      )}
    </>
  );
}
