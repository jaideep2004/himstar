import { writeAuditLog } from "@/lib/audit";
import { getDb } from "@/lib/db";
import { assertDomain } from "@/lib/errors";
import type { WalletLedgerEntry } from "../types";
import {
  findWalletById,
  findWithdrawalById,
  insertWithdrawalRequest,
  updateWalletBalance,
  updateWithdrawalRequest,
} from "../repositories/wallet-repository";
import { executePayout } from "./payout-service";

export async function appendWalletLedgerEntry(
  entry: Omit<WalletLedgerEntry, "_id" | "createdAt">,
) {
  assertDomain(entry.amount > 0, "Ledger amount must be positive.");
  const db = await getDb();
  const doc: WalletLedgerEntry = { ...entry, createdAt: new Date() };
  const result = await db.collection<WalletLedgerEntry>("wallet_ledger").insertOne(doc);
  await writeAuditLog({
    actorId: entry.createdBy,
    action: "wallet.ledger.append",
    entityType: "wallet",
    entityId: entry.walletId,
    after: { ...doc, _id: result.insertedId.toString() },
  });
  return result.insertedId.toString();
}

export async function createWithdrawalRequest(input: {
  userId: string;
  walletId: string;
  amount: number;
  method: "bank" | "upi";
  destination: string;
}) {
  const wallet = await findWalletById(input.walletId);
  assertDomain(wallet, "Wallet not found.", 404);
  assertDomain(wallet.userId === input.userId, "Wallet does not belong to user.", 403);
  assertDomain(wallet.availableBalance >= input.amount, "Insufficient wallet balance.");

  await updateWalletBalance({
    id: input.walletId,
    availableDelta: -input.amount,
    pendingDelta: input.amount,
  });

  const now = new Date();
  return insertWithdrawalRequest({
    userId: input.userId,
    walletId: input.walletId,
    amount: input.amount,
    method: input.method,
    destination: input.destination,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  });
}

export async function reviewWithdrawal(input: {
  id: string;
  actorId: string;
  status: "approved" | "rejected";
  remarks?: string;
}) {
  const request = await findWithdrawalById(input.id);
  assertDomain(request, "Withdrawal not found.", 404);
  assertDomain(request.status === "pending", "Withdrawal already reviewed.", 409);

  const payoutResult = input.status === "approved"
    ? await executePayout(request)
    : null;

  const payoutId = payoutResult?.payoutId;
  const approved = payoutResult !== null && payoutId !== undefined;
  const rejected = payoutResult !== null && payoutId === undefined;

  if (input.status === "rejected" || rejected) {
    await updateWalletBalance({
      id: request.walletId,
      availableDelta: request.amount,
      pendingDelta: -request.amount,
    });
  }

  const finalStatus = approved ? "approved" : "rejected";
  const reviewed = await updateWithdrawalRequest({
    id: input.id,
    status: finalStatus,
    reviewedBy: input.actorId,
    remarks: rejected ? "External payout failed. Funds returned to available." : input.remarks,
    payoutId,
  });

  if (approved && payoutId) {
    await appendWalletLedgerEntry({
      walletId: request.walletId,
      userId: request.userId,
      type: "WITHDRAWAL",
      amount: request.amount,
      direction: "debit",
      sourceType: "withdrawal",
      sourceId: input.id,
      balanceAfter: 0,
      createdBy: input.actorId,
    });
    await updateWalletBalance({
      id: request.walletId,
      availableDelta: 0,
      pendingDelta: -request.amount,
    });
  }

  return reviewed;
}

