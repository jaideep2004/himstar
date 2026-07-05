import { createGoogleAuthUrl } from "@/domains/auth/services/google-oauth-service";
import { jsonError } from "@/lib/http";

export async function GET() {
  try {
    return Response.redirect(await createGoogleAuthUrl(), 302);
  } catch (error) {
    return jsonError(error);
  }
}

