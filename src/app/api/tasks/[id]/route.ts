import { route } from "@/server/route";
import { deleteTask, getTask, updateTask } from "@/server/services/tasks";
import { taskPatchSchema } from "@/shared/schemas";

export const GET = route({}, ({ id }) => getTask(id));
export const PATCH = route({ schema: taskPatchSchema }, ({ member, id, body }) => updateTask(member, id, body));
export const DELETE = route({}, ({ member, id }) => deleteTask(member, id));
