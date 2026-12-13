import { route } from "@/server/route";
import { signIn } from "@/server/services/auth";
import { signInSchema } from "@/shared/schemas";

export const POST = route({ public: true, schema: signInSchema }, ({ body }) => signIn(body.email, body.password));
