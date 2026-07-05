import { clearSessionCookie } from "@/domains/auth/services/session-cookie";
import { jsonOk } from "@/lib/http";

export async function POST() {
  await clearSessionCookie();
  return jsonOk({ ok: true });
}

