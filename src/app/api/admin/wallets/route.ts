import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import {
  listWalletLedgerEntries,
  listWallets,
  listWithdrawalRequests,
} from "@/domains/wallet/repositories/wallet-repository";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    await requirePermission(await getCurrentUser(), "wallet.approveWithdrawal");
    const [wallets, withdrawals, ledger] = await Promise.all([
      listWallets(),
      listWithdrawalRequests(),
      listWalletLedgerEntries(),
    ]);
    return jsonOk({ wallets, withdrawals, ledger });
  } catch (error) {
    return jsonError(error);
  }
}
