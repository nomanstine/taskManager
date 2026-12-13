import { route } from "@/server/route";
import { changePassword } from "@/server/services/auth";
import { changePasswordSchema } from "@/shared/schemas";

/** Always the signed-in member's own password: the request cannot name anyone else. */
export const POST = route({ schema: changePasswordSchema }, ({ member, body }) =>
  changePassword(member, body.current, body.password),
);
