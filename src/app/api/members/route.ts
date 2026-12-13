import { route } from "@/server/route";
import { inviteMember, listMembers } from "@/server/services/auth";
import { inviteSchema } from "@/shared/schemas";

export const GET = route({}, () => listMembers());
export const POST = route({ schema: inviteSchema }, ({ member, body }) => inviteMember(member, body));
