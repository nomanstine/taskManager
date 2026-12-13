import { num, oneOf } from "@/server/query";
import { route } from "@/server/route";
import { listActivity } from "@/server/services/activity";
import { ACTIVITY_TYPES } from "@/shared/constants";

export const GET = route({}, ({ query }) =>
  listActivity({
    projectId: num(query, "project"),
    actorId: num(query, "member"),
    taskId: num(query, "task"),
    type: oneOf(query, "type", ACTIVITY_TYPES),
    cursor: num(query, "cursor"),
  }),
);
