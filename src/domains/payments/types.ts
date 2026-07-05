import type { ObjectId } from "mongodb";

export type TransactionStatus = "created" | "authorized" | "captured" | "failed" | "refunded";

export type Transaction = {
  _id?: ObjectId;
  userId: string;
  contestId?: string;
  provider: "razorpay" | "internal";
  providerOrderId: string;
  providerPaymentId?: string;
  providerSignature?: string;
  amount: number;
  currency: "INR";
  status: TransactionStatus;
  webhookVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type CreatePaymentOrderResult = {
  orderId: string;
  transactionId: string;
  amount: number;
  currency: "INR";
  paymentRequired: boolean;
  enrollmentId?: string;
};
