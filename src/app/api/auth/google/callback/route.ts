import { completeGoogleLogin } from "@/domains/auth/services/google-oauth-service";
import { setSessionCookie } from "@/domains/auth/services/session-cookie";
import { env } from "@/lib/env";
import { jsonError } from "@/lib/http";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const code = url.searchParams.get("code");
    const state = url.searchParams.get("state");
    if (!code || !state) {
      return Response.redirect(`${env.APP_URL}/login?error=google_oauth`, 302);
    }

    const token = await completeGoogleLogin({ code, state });
    await setSessionCookie(token);
    return Response.redirect(`${env.APP_URL}/participant/kyc`, 302);
  } catch (error) {
    return jsonError(error);
  }
}

