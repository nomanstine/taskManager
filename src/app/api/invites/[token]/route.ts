import { route } from "@/server/route";
import { acceptInvite, readInvite } from "@/server/services/auth";
import { setPasswordSchema } from "@/shared/schemas";

export const GET = route({ public: true }, ({ params }) => readInvite(params.token));
export const POST = route({ public: true, schema: setPasswordSchema }, ({ params, body }) =>
  acceptInvite(params.token, body.password),
);
