import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { listTransactions } from "@/domains/payments/repositories/transaction-repository";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    await requirePermission(await getCurrentUser(), "analytics.read");
    return jsonOk({ transactions: await listTransactions() });
  } catch (error) {
    return jsonError(error);
  }
}
