import { resetPasswordSchema } from "@/domains/auth/schemas";
import { resetPassword } from "@/domains/auth/services/auth-service";
import { jsonError, jsonOk } from "@/lib/http";

export async function POST(request: Request) {
  try {
    const input = resetPasswordSchema.parse(await request.json());
    return jsonOk(await resetPassword(input));
  } catch (error) {
    return jsonError(error);
  }
}

