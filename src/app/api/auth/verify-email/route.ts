import { verifyEmailSchema } from "@/domains/auth/schemas";
import { verifyEmailToken } from "@/domains/auth/services/auth-service";
import { jsonError, jsonOk } from "@/lib/http";

export async function POST(request: Request) {
  try {
    const input = verifyEmailSchema.parse(await request.json());
    return jsonOk(await verifyEmailToken(input.token));
  } catch (error) {
    return jsonError(error);
  }
}

