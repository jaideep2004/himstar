import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { reviewKycSchema } from "@/domains/kyc/schemas";
import { reviewKyc } from "@/domains/kyc/services/kyc-service";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requirePermission(await getCurrentUser(), "kyc.review");
    const { id } = await context.params;
    const input = reviewKycSchema.parse(await request.json());
    const reviewed = await reviewKyc({ id, actorId: user.id, ...input });
    return jsonOk({ kyc: reviewed });
  } catch (error) {
    return jsonError(error);
  }
}
