import { after } from "next/server";
import { route } from "@/server/route";
import { sendPasswordReset } from "@/server/services/auth";
import { forgotPasswordSchema } from "@/shared/schemas";

/** Answers the same way, and as fast, whether or not the email belongs to a member. */
export const POST = route({ public: true, schema: forgotPasswordSchema }, async ({ body }) => {
  after(() => sendPasswordReset(body.email).catch(console.error));
});
