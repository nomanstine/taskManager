// Adds a member without signing in (needed for the very first one, as there is no sign up)
// and prints their invite link. Run again for someone who has not joined yet to get a new link.
// Usage: npm run member:create -- "Name" email@example.com
import { and, eq, isNull } from "drizzle-orm";
import { INVITE_DAYS } from "../src/shared/constants.ts";
import { hashToken, newToken } from "../src/server/crypto.ts";
import { db } from "../src/server/db.ts";
import { invites, members } from "../src/server/schema.ts";

const [name, address] = process.argv.slice(2).map((value) => value.trim());
const email = address?.toLowerCase();
if (!name || !email?.includes("@")) {
  console.error('Usage: npm run member:create -- "Name" email@example.com');
  process.exit(1);
}

const token = newToken();
const created = await db().transaction(async (tx) => {
  let [member] = await tx.select().from(members).where(eq(members.email, email));
  if (member?.passwordHash) return false;
  member ??= (await tx.insert(members).values({ name, email }).returning())[0];
  await tx.delete(invites).where(and(eq(invites.memberId, member.id), isNull(invites.usedAt)));
  const expiresAt = new Date(Date.now() + INVITE_DAYS * 864e5);
  await tx.insert(invites).values({ memberId: member.id, tokenHash: hashToken(token), expiresAt });
  return true;
});
await db().$client.end();

if (!created) {
  console.error(`${email} has already joined and can sign in.`);
  process.exit(1);
}
console.log(`${process.env.APP_URL ?? "http://localhost:3000"}/invite/${token}`);
