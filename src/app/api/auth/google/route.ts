import { NextResponse } from "next/server";
import { newToken } from "@/server/crypto";
import { consentUrl, googleEnabled, STATE_COOKIE } from "@/server/google";
import { appUrl } from "@/server/mail";
import { route } from "@/server/route";
import { setPhoto } from "@/server/services/photo";
import { currentMember } from "@/server/session";

/** Sends a signed-in member to Google's consent page. A browser visit, not a JSON call. */
export async function GET() {
  if (!(await currentMember())) return NextResponse.redirect(new URL("/sign-in", appUrl()));
  if (!googleEnabled()) return new NextResponse(null, { status: 404 });

  const state = newToken();
  const response = NextResponse.redirect(consentUrl(state));
  response.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: "lax",
    secure: appUrl().startsWith("https:"),
    path: "/api/auth/google",
    maxAge: 600,
  });
  return response;
}

export const DELETE = route({}, ({ member }) => setPhoto(member, null));
