import type { ActivityType } from "@/shared/types";
import type { Executor } from "./db";
import { activityLog } from "./schema";

type Entry = {
  actorId: number | null;
  action: `${ActivityType}.${string}`;
  taskId?: number | null;
  projectIds?: number[];
  details?: Record<string, string | number | null>;
};

export async function logActivity(tx: Executor, entry: Entry) {
  await tx.insert(activityLog).values({ ...entry, type: entry.action.split(".")[0] as ActivityType });
}
