// Prints a password reset link, for when nobody can sign in to create one in the app.
// Usage: npm run member:reset -- email@example.com
import { and, eq, isNull } from "drizzle-orm";
import { RESET_HOURS } from "../src/shared/constants.ts";
import { hashToken, newToken } from "../src/server/crypto.ts";
import { db } from "../src/server/db.ts";
import { invites, members } from "../src/server/schema.ts";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Usage: npm run member:reset -- email@example.com");
  process.exit(1);
}

const token = newToken();
const found = await db().transaction(async (tx) => {
  const [member] = await tx.select().from(members).where(eq(members.email, email));
  if (!member?.passwordHash) return false;
  await tx.delete(invites).where(and(eq(invites.memberId, member.id), isNull(invites.usedAt)));
  const expiresAt = new Date(Date.now() + RESET_HOURS * 36e5);
  await tx.insert(invites).values({ memberId: member.id, tokenHash: hashToken(token), expiresAt });
  return true;
});
await db().$client.end();

if (!found) {
  console.error(`No member with a password has the email ${email}.`);
  process.exit(1);
}
console.log(`${process.env.APP_URL ?? "http://localhost:3000"}/invite/${token}`);
