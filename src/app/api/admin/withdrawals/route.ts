import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { listWithdrawalRequests } from "@/domains/wallet/repositories/wallet-repository";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET(request: Request) {
  try {
    await requirePermission(await getCurrentUser(), "wallet.approveWithdrawal");
    const status = new URL(request.url).searchParams.get("status") ?? undefined;
    return jsonOk({
      withdrawals: await listWithdrawalRequests(
        status as Parameters<typeof listWithdrawalRequests>[0],
      ),
    });
  } catch (error) {
    return jsonError(error);
  }
}

