import { appUrl } from "./mail";

/** Google is used for one thing: copying a signed-in member's profile picture. It never signs anyone in. */
export const googleEnabled = () => Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const STATE_COOKIE = "google_state";

const redirectUri = () => `${appUrl()}/api/auth/google/callback`;

export function consentUrl(state: string) {
  const url = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  url.search = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: redirectUri(),
    response_type: "code",
    scope: "openid profile",
    prompt: "select_account",
    state,
  }).toString();
  return url.toString();
}

/** Exchanges the code for the picture's address. Throws if Google refuses or sends something else. */
export async function fetchPhoto(code: string) {
  const token = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID!,
      client_secret: process.env.GOOGLE_CLIENT_SECRET!,
      redirect_uri: redirectUri(),
      grant_type: "authorization_code",
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!token.ok) throw new Error(`Google token request failed: ${token.status} ${await token.text()}`);
  const { access_token } = (await token.json()) as { access_token: string };

  const profile = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { authorization: `Bearer ${access_token}` },
    signal: AbortSignal.timeout(10_000),
  });
  if (!profile.ok) throw new Error(`Google profile request failed: ${profile.status}`);
  const { picture } = (await profile.json()) as { picture?: string };
  const url = new URL(picture ?? "");
  if (url.protocol !== "https:" || !url.hostname.endsWith(".googleusercontent.com")) throw new Error("Unexpected picture address");
  return url.toString();
}
