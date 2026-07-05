import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { getOrCreateReferralCode, getReferralSummary } from "@/domains/referrals/services/referral-service";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    const user = await requirePermission(await getCurrentUser(), "contests.enroll");
    await getOrCreateReferralCode(user.id);
    const summary = await getReferralSummary(user.id);
    return jsonOk(summary);
  } catch (error) {
    return jsonError(error);
  }
}
