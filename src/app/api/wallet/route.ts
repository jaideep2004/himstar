import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { findWalletByUserId } from "@/domains/wallet/repositories/wallet-repository";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    const user = await requirePermission(await getCurrentUser(), "wallet.withdraw");
    const wallet = await findWalletByUserId(user.id);

    return jsonOk({ wallet });
  } catch (error) {
    return jsonError(error);
  }
}
