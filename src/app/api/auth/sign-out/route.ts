import { route } from "@/server/route";
import { signOut } from "@/server/services/auth";

export const POST = route({}, ({ member }) => signOut(member));
