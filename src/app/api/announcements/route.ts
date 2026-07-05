import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { listPublishedAnnouncements } from "@/domains/announcements/repositories/announcement-repository";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    const user = await getCurrentUser();
    return jsonOk({ announcements: await listPublishedAnnouncements(user?.role ?? "viewer") });
  } catch (error) {
    return jsonError(error);
  }
}
