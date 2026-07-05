import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { findUserById } from "@/domains/users/repositories/user-repository";
import { toPublicUser } from "@/domains/users/services/user-service";
import { jsonOk } from "@/lib/http";

export async function GET() {
  const sessionUser = await getCurrentUser();
  if (!sessionUser) {
    return jsonOk({ user: null });
  }

  const user = await findUserById(sessionUser.id);
  return jsonOk({ user: user ? toPublicUser(user) : null });
}
