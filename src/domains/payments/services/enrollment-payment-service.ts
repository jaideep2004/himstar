import { assertDomain } from "@/lib/errors";
import crypto from "crypto";
import { createContestOrder, verifyRazorpayWebhook } from "./payment-service";
import {
  findTransactionByOrderId,
  insertTransaction,
  updateTransactionStatus,
} from "../repositories/transaction-repository";
import { createRegisteredEnrollment, validateEnrollmentRequest } from "@/domains/enrollments/services/enrollment-service";
import type { CreatePaymentOrderResult, Transaction } from "../types";

export async function createEnrollmentPaymentOrder(input: {
  contestId: string;
  userId: string;
}): Promise<CreatePaymentOrderResult> {
  const { contest } = await validateEnrollmentRequest(input);
  const now = new Date();

  if (contest.entryFee === 0) {
    const transaction: Transaction = {
      userId: input.userId,
      contestId: input.contestId,
      provider: "internal",
      providerOrderId: `free_${crypto.randomUUID()}`,
      amount: 0,
      currency: "INR",
      status: "captured",
      webhookVerified: true,
      createdAt: now,
      updatedAt: now,
    };
    const transactionId = await insertTransaction(transaction);
    const enrollmentId = await createRegisteredEnrollment({
      contestId: input.contestId,
      userId: input.userId,
      paymentId: transactionId,
    });
    return {
      orderId: transaction.providerOrderId,
      transactionId,
      amount: 0,
      currency: "INR",
      paymentRequired: false,
      enrollmentId,
    };
  }

  const order = await createContestOrder({
    amountInPaise: contest.entryFee * 100,
    contestId: input.contestId,
    userId: input.userId,
  });
  const transaction: Transaction = {
    userId: input.userId,
    contestId: input.contestId,
    provider: "razorpay",
    providerOrderId: order.id,
    amount: contest.entryFee,
    currency: "INR",
    status: "created",
    webhookVerified: false,
    createdAt: now,
    updatedAt: now,
  };
  const transactionId = await insertTransaction(transaction);
  return {
    orderId: order.id,
    transactionId,
    amount: contest.entryFee,
    currency: "INR",
    paymentRequired: true,
  };
}

type RazorpayWebhookPayload = {
  event: string;
  payload?: {
    payment?: {
      entity?: {
        id: string;
        order_id: string;
        status: string;
      };
    };
  };
};

export async function handleRazorpayWebhook(input: {
  body: string;
  signature: string;
}) {
  assertDomain(verifyRazorpayWebhook(input.body, input.signature), "Invalid webhook signature.", 400);
  const payload = JSON.parse(input.body) as RazorpayWebhookPayload;
  const payment = payload.payload?.payment?.entity;
  assertDomain(payment?.order_id, "Payment payload missing order.", 400);
  const transaction = await findTransactionByOrderId(payment.order_id);
  assertDomain(transaction?._id && transaction.contestId, "Transaction not found.", 404);

  const updated = await updateTransactionStatus({
    id: transaction._id.toString(),
    status: payment.status === "captured" ? "captured" : "failed",
    providerPaymentId: payment.id,
    webhookVerified: true,
  });

  if (payment.status === "captured") {
    await createRegisteredEnrollment({
      contestId: transaction.contestId,
      userId: transaction.userId,
      paymentId: transaction._id.toString(),
    });
  }

  return { transaction: updated };
}
