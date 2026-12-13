"use client";

import { useEffect, useState } from "react";
import { Input, NativeSelect } from "@/components/ui/form";
import { useMembers } from "@/features/members/hooks";
import { useFilters } from "@/hooks/use-filters";
import { t, tn } from "@/lib/i18n";
import { ACTIVITY_TYPES, PRIORITIES } from "@/shared/constants";

/** Search box that writes to the URL shortly after typing stops. */
function Search() {
  const { filters, setFilters } = useFilters();
  const [value, setValue] = useState(filters.q ?? "");
  useEffect(() => {
    if (value === (filters.q ?? "")) return;
    const timer = setTimeout(() => setFilters({ q: value || undefined }), 250);
    return () => clearTimeout(timer);
  }, [value, filters.q, setFilters]);
  return (
    <Input
      type="search"
      className="control-inline control-search"
      placeholder={t("filters.search")}
      aria-label={t("filters.search")}
      value={value}
      onChange={(event) => setValue(event.target.value)}
    />
  );
}

export function FiltersBar({ view, count }: { view: "tasks" | "activity"; count?: number }) {
  const { filters, setFilters } = useFilters();
  const { data: members = [] } = useMembers();
  const isTasks = view === "tasks";

  return (
    <div className="filters">
      {isTasks && <Search />}
      {isTasks && (
        <NativeSelect
          className="control-inline"
          aria-label={t("filters.label.priority")}
          value={filters.priority ?? ""}
          onChange={(event) => setFilters({ priority: PRIORITIES.find((p) => p === event.target.value) })}
          options={[
            { value: "", label: t("filters.allPriorities") },
            ...PRIORITIES.map((p) => ({ value: p, label: t(`priority.${p}`) })),
          ]}
        />
      )}
      <NativeSelect
        className="control-inline"
        aria-label={t("filters.label.member")}
        value={filters.member ?? ""}
        onChange={(event) => setFilters({ member: Number(event.target.value) || undefined })}
        options={[
          { value: "", label: t(isTasks ? "filters.allAssignees" : "filters.allMembers") },
          ...members.map((m) => ({ value: m.id, label: m.name })),
        ]}
      />
      {!isTasks && (
        <NativeSelect
          className="control-inline"
          aria-label={t("filters.label.type")}
          value={filters.type ?? ""}
          onChange={(event) => setFilters({ type: ACTIVITY_TYPES.find((type) => type === event.target.value) })}
          options={[
            { value: "", label: t("filters.allActivity") },
            ...ACTIVITY_TYPES.map((type) => ({ value: type, label: t(`activity.types.${type}`) })),
          ]}
        />
      )}
      <span className="spacer" />
      {count !== undefined && <span className="text-caption">{tn("tasks.count", count)}</span>}
    </div>
  );
}
