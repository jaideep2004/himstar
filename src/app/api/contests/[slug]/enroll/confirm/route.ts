import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { findContestBySlug } from "@/domains/contests/repositories/contest-repository";
import { createRegisteredEnrollment } from "@/domains/enrollments/services/enrollment-service";
import { findTransactionByOrderId } from "@/domains/payments/repositories/transaction-repository";
import { requirePermission } from "@/domains/permissions/guard";
import { assertDomain } from "@/lib/errors";
import { jsonError, jsonOk } from "@/lib/http";
import { z } from "zod";

const confirmSchema = z.object({
  orderId: z.string(),
});

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  try {
    const user = await requirePermission(await getCurrentUser(), "contests.enroll");
    const { slug } = await context.params;
    const { orderId } = confirmSchema.parse(await request.json());

    const contest = await findContestBySlug(slug);
    assertDomain(contest?._id, "Contest not found.", 404);

    const transaction = await findTransactionByOrderId(orderId);
    assertDomain(transaction, "Transaction not found.", 404);
    assertDomain(transaction.contestId === contest._id.toString(), "Transaction does not match contest.", 400);
    assertDomain(transaction.userId === user.id, "Transaction does not match user.", 400);

    const enrollmentId = await createRegisteredEnrollment({
      contestId: contest._id.toString(),
      userId: user.id,
      paymentId: transaction._id!.toString(),
    });

    return jsonOk({ enrollmentId }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
