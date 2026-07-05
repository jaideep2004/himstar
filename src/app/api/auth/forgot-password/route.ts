import { forgotPasswordSchema } from "@/domains/auth/schemas";
import { requestPasswordReset } from "@/domains/auth/services/auth-service";
import { jsonError, jsonOk } from "@/lib/http";

export async function POST(request: Request) {
  try {
    const input = forgotPasswordSchema.parse(await request.json());
    return jsonOk(await requestPasswordReset(input.email));
  } catch (error) {
    return jsonError(error);
  }
}

