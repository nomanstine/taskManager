import { route } from "@/server/route";
import { createProject, listProjects } from "@/server/services/projects";
import { projectSchema } from "@/shared/schemas";

export const GET = route({}, () => listProjects());
export const POST = route({ schema: projectSchema }, ({ member, body }) => createProject(member, body.name));
