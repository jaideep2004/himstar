import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import type { Transaction, TransactionStatus } from "../types";

export async function insertTransaction(transaction: Transaction) {
  const db = await getDb();
  const result = await db.collection<Transaction>("transactions").insertOne(transaction);
  return result.insertedId.toString();
}

export async function findTransactionByOrderId(providerOrderId: string) {
  const db = await getDb();
  return db.collection<Transaction>("transactions").findOne({ providerOrderId });
}

export async function listTransactions(limit = 100) {
  const db = await getDb();
  return db
    .collection<Transaction>("transactions")
    .find({})
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();
}

export async function updateTransactionStatus(input: {
  id: string;
  status: TransactionStatus;
  providerPaymentId?: string;
  providerSignature?: string;
  webhookVerified?: boolean;
}) {
  const db = await getDb();
  return db.collection<Transaction>("transactions").findOneAndUpdate(
    { _id: new ObjectId(input.id) },
    {
      $set: {
        status: input.status,
        providerPaymentId: input.providerPaymentId,
        providerSignature: input.providerSignature,
        webhookVerified: input.webhookVerified ?? false,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" },
  );
}
