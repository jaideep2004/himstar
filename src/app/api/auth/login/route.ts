import { jsonError, jsonOk } from "@/lib/http";
import { loginUser } from "@/domains/auth/services/auth-service";
import { setSessionCookie } from "@/domains/auth/services/session-cookie";
import { loginSchema } from "@/domains/users/schemas";

export async function POST(request: Request) {
  try {
    const input = loginSchema.parse(await request.json());
    const result = await loginUser(input);
    await setSessionCookie(result.token);
    return jsonOk({ user: result.user });
  } catch (error) {
    return jsonError(error);
  }
}

