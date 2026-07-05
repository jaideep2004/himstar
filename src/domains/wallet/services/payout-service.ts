import { env } from "@/lib/env";
import { getRazorpayClient } from "@/lib/providers";
import type { WithdrawalRequest } from "../types";

export async function executePayout(
  request: WithdrawalRequest,
): Promise<{ payoutId?: string }> {
  const accountNumber = env.RAZORPAY_ACCOUNT_NUMBER;

  if (!accountNumber) {
    console.warn("[payout] RAZORPAY_ACCOUNT_NUMBER not set — bookkeeping only.");
    return {};
  }

  const razorpay = getRazorpayClient();

  const fundAccount = request.method === "upi"
    ? { account_type: "vpa", vpa: { address: request.destination } }
    : {
        account_type: "bank_account",
        bank_account: {
          name: request.destination.split("|")[0] ?? "User",
          ifsc: request.destination.split("|")[1] ?? "",
          account_number: request.destination.split("|")[2] ?? "",
        },
      };

  const payout = await razorpay.api.post<
    Record<string, unknown>,
    Record<string, unknown>
  >({
    url: "/v1/payouts",
    data: {
      account_number: accountNumber,
      fund_account: fundAccount,
      amount: request.amount * 100,
      currency: "INR",
      mode: request.method === "upi" ? "UPI" : "NEFT",
      purpose: "payout",
      reference_id: `wd_${request._id!.toString()}`,
      narration: "Himstar withdrawal payout",
    },
  });

  const payoutId = payout?.id as string | undefined;

  if (!payoutId) {
    console.error("[payout] Razorpay returned no payout ID", payout);
  }

  return { payoutId };
}
