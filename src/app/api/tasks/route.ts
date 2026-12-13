import { num, oneOf } from "@/server/query";
import { route } from "@/server/route";
import { autoArchive, createTask, listTasks } from "@/server/services/tasks";
import { PRIORITIES } from "@/shared/constants";
import { taskCreateSchema } from "@/shared/schemas";

export const GET = route({}, async ({ query }) => {
  await autoArchive();
  return listTasks({
    projectId: num(query, "project"),
    assigneeId: num(query, "member"),
    priority: oneOf(query, "priority", PRIORITIES),
    search: query.get("q") ?? undefined,
    archived: query.get("archived") === "true",
  });
});
export const POST = route({ schema: taskCreateSchema }, ({ member, body }) => createTask(member, body));
