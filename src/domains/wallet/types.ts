import type { ObjectId } from "mongodb";

export type WalletLedgerType = "ENTRY_FEE" | "PRIZE" | "REFUND" | "WITHDRAWAL";

export type Wallet = {
  _id?: ObjectId;
  userId: string;
  availableBalance: number;
  pendingBalance: number;
  updatedAt: Date;
};

export type WalletLedgerEntry = {
  _id?: ObjectId;
  walletId: string;
  userId: string;
  type: WalletLedgerType;
  amount: number;
  direction: "credit" | "debit";
  sourceType: "contest" | "payment" | "withdrawal" | "admin_adjustment";
  sourceId: string;
  balanceAfter: number;
  createdAt: Date;
  createdBy: string;
};

export type WithdrawalRequest = {
  _id?: ObjectId;
  userId: string;
  walletId: string;
  amount: number;
  method: "bank" | "upi";
  destination: string;
  status: "pending" | "approved" | "rejected" | "failed";
  reviewedBy?: string;
  reviewedAt?: Date;
  remarks?: string;
  payoutId?: string;
  createdAt: Date;
  updatedAt: Date;
};

