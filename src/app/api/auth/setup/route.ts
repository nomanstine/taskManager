import { route } from "@/server/route";
import { createFirstMember } from "@/server/services/auth";
import { setupSchema } from "@/shared/schemas";

export const POST = route({ public: true, schema: setupSchema }, ({ body }) => createFirstMember(body));
