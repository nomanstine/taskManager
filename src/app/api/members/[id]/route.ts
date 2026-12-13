import { route } from "@/server/route";
import { cancelInvite } from "@/server/services/auth";

export const DELETE = route({}, ({ member, id }) => cancelInvite(member, id));
