import { route } from "@/server/route";
import { deleteProject, renameProject } from "@/server/services/projects";
import { projectSchema } from "@/shared/schemas";

export const PATCH = route({ schema: projectSchema }, ({ member, id, body }) => renameProject(member, id, body.name));
export const DELETE = route({}, ({ member, id }) => deleteProject(member, id));
