import { jsonError, jsonOk } from "@/lib/http";
import { registerUserSchema } from "@/domains/users/schemas";
import { registerUser } from "@/domains/auth/services/auth-service";
import { setSessionCookie } from "@/domains/auth/services/session-cookie";

export async function POST(request: Request) {
  try {
    const input = registerUserSchema.parse(await request.json());
    const result = await registerUser(input);
    await setSessionCookie(result.token);
    return jsonOk({ user: result.user }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}

