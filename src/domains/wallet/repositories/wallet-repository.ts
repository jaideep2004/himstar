import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import type { Wallet, WithdrawalRequest } from "../types";

export async function findWalletById(id: string) {
  const db = await getDb();
  return db.collection<Wallet>("wallets").findOne({ _id: new ObjectId(id) });
}

export async function findWalletByUserId(userId: string) {
  const db = await getDb();
  return db.collection<Wallet>("wallets").findOne({ userId });
}

export async function listWallets(limit = 100) {
  const db = await getDb();
  return db
    .collection<Wallet>("wallets")
    .find({})
    .sort({ updatedAt: -1 })
    .limit(limit)
    .toArray();
}

export async function updateWalletBalance(input: {
  id: string;
  availableDelta: number;
  pendingDelta: number;
}) {
  const db = await getDb();
  return db.collection<Wallet>("wallets").findOneAndUpdate(
    { _id: new ObjectId(input.id) },
    {
      $inc: {
        availableBalance: input.availableDelta,
        pendingBalance: input.pendingDelta,
      },
      $set: { updatedAt: new Date() },
    },
    { returnDocument: "after" },
  );
}

export async function insertWithdrawalRequest(request: WithdrawalRequest) {
  const db = await getDb();
  const result = await db
    .collection<WithdrawalRequest>("withdrawal_requests")
    .insertOne(request);
  return result.insertedId.toString();
}

export async function findWithdrawalById(id: string) {
  const db = await getDb();
  return db
    .collection<WithdrawalRequest>("withdrawal_requests")
    .findOne({ _id: new ObjectId(id) });
}

export async function listWithdrawalRequests(status?: WithdrawalRequest["status"]) {
  const db = await getDb();
  return db
    .collection<WithdrawalRequest>("withdrawal_requests")
    .find({ ...(status ? { status } : {}) })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();
}

export async function listWalletLedgerEntries(limit = 100) {
  const db = await getDb();
  return db
    .collection("wallet_ledger")
    .find({})
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();
}

export async function updateWithdrawalRequest(input: {
  id: string;
  status: "approved" | "rejected" | "failed";
  reviewedBy: string;
  remarks?: string;
  payoutId?: string;
}) {
  const db = await getDb();
  return db.collection<WithdrawalRequest>("withdrawal_requests").findOneAndUpdate(
    { _id: new ObjectId(input.id) },
    {
      $set: {
        status: input.status,
        reviewedBy: input.reviewedBy,
        reviewedAt: new Date(),
        remarks: input.remarks,
        payoutId: input.payoutId,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" },
  );
}
