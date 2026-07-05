import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { findContestBySlug } from "@/domains/contests/repositories/contest-repository";
import { requirePermission } from "@/domains/permissions/guard";
import { createEnrollmentPaymentOrder } from "@/domains/payments/services/enrollment-payment-service";
import { assertDomain } from "@/lib/errors";
import { jsonError, jsonOk } from "@/lib/http";

export async function POST(_request: Request, context: { params: Promise<{ slug: string }> }) {
  try {
    const user = await requirePermission(await getCurrentUser(), "contests.enroll");
    const { slug } = await context.params;
    const contest = await findContestBySlug(slug);
    assertDomain(contest?._id, "Contest not found.", 404);
    return jsonOk(
      await createEnrollmentPaymentOrder({
        contestId: contest._id.toString(),
        userId: user.id,
      }),
      { status: 201 },
    );
  } catch (error) {
    return jsonError(error);
  }
}
