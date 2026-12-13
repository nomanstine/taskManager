import { route } from "@/server/route";
import { deleteProject, updateProject } from "@/server/services/projects";
import { projectPatchSchema } from "@/shared/schemas";

export const PATCH = route({ schema: projectPatchSchema }, ({ member, id, body }) => updateProject(member, id, body));
export const DELETE = route({}, ({ member, id }) => deleteProject(member, id));
