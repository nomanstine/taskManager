import { NextResponse, type NextRequest } from "next/server";
import { fetchPhoto, googleEnabled, STATE_COOKIE } from "@/server/google";
import { appUrl } from "@/server/mail";
import { setPhoto } from "@/server/services/photo";
import { currentMember } from "@/server/session";

export async function GET(request: NextRequest) {
  const member = await currentMember();
  if (!member) return NextResponse.redirect(new URL("/sign-in", appUrl()));
  if (!googleEnabled()) return new NextResponse(null, { status: 404 });

  const query = request.nextUrl.searchParams;
  const code = query.get("code");
  const state = request.cookies.get(STATE_COOKIE)?.value;
  let result = "failed";
  // the state proves this browser started the request
  if (code && state && query.get("state") === state) {
    try {
      await setPhoto(member, await fetchPhoto(code));
      result = "saved";
    } catch (error) {
      console.error("Google photo not saved:", (error as Error).message);
    }
  }

  const response = NextResponse.redirect(new URL(`/board?photo=${result}`, appUrl()));
  response.cookies.delete({ name: STATE_COOKIE, path: "/api/auth/google" });
  return response;
}
