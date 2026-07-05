import crypto from "crypto";
import { env } from "@/lib/env";
import { assertDomain } from "@/lib/errors";
import { getRazorpayClient } from "@/lib/providers";

export async function createContestOrder(input: {
  amountInPaise: number;
  contestId: string;
  userId: string;
}) {
  assertDomain(input.amountInPaise > 0, "Order amount must be positive.");
  return getRazorpayClient().orders.create({
    amount: input.amountInPaise,
    currency: "INR",
    notes: {
      contestId: input.contestId,
      userId: input.userId,
    },
  });
}

export function verifyRazorpayWebhook(body: string, signature: string) {
  assertDomain(env.RAZORPAY_WEBHOOK_SECRET, "Razorpay webhook secret missing.");
  const expected = crypto
    .createHmac("sha256", env.RAZORPAY_WEBHOOK_SECRET)
    .update(body)
    .digest("hex");

  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}

