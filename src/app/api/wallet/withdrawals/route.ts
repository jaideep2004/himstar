import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { createWithdrawalSchema } from "@/domains/wallet/schemas";
import { createWithdrawalRequest } from "@/domains/wallet/services/ledger-service";
import { jsonError, jsonOk } from "@/lib/http";

export async function POST(request: Request) {
  try {
    const user = await requirePermission(await getCurrentUser(), "wallet.withdraw");
    const input = createWithdrawalSchema.parse(await request.json());
    return jsonOk({ id: await createWithdrawalRequest({ userId: user.id, ...input }) }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}

