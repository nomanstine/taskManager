import { route } from "@/server/route";
import { archiveDone } from "@/server/services/tasks";
import { archiveDoneSchema } from "@/shared/schemas";

export const POST = route({ schema: archiveDoneSchema }, ({ member, body }) => archiveDone(member, body.taskIds));
