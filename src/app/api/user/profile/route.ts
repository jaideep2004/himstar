import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { userProfileUpdateSchema } from "@/domains/users/schemas";
import { toPublicUser } from "@/domains/users/services/user-service";
import { updateUserProfile } from "@/domains/users/repositories/user-repository";
import { assertDomain } from "@/lib/errors";
import { jsonError, jsonOk } from "@/lib/http";

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    assertDomain(user, "Authentication required.", 401);
    const input = userProfileUpdateSchema.parse(await request.json());
    const updated = await updateUserProfile(user.id, input);
    assertDomain(updated, "User not found.", 404);
    return jsonOk({ user: toPublicUser(updated) });
  } catch (error) {
    return jsonError(error);
  }
}
