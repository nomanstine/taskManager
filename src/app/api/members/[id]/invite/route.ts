import { route } from "@/server/route";
import { renewInvite } from "@/server/services/auth";

export const POST = route({}, ({ member, id }) => renewInvite(member, id));
