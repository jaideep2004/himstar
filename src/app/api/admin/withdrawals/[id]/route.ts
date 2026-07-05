import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { reviewWithdrawalSchema } from "@/domains/wallet/schemas";
import { reviewWithdrawal } from "@/domains/wallet/services/ledger-service";
import { jsonError, jsonOk } from "@/lib/http";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requirePermission(await getCurrentUser(), "wallet.approveWithdrawal");
    const { id } = await context.params;
    const input = reviewWithdrawalSchema.parse(await request.json());
    return jsonOk({ withdrawal: await reviewWithdrawal({ id, actorId: user.id, ...input }) });
  } catch (error) {
    return jsonError(error);
  }
}
