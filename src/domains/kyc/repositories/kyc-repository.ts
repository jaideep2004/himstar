import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { notDeletedFilter } from "@/lib/soft-delete";
import type { KycRequest } from "../types";

export async function findLatestKycByUserId(userId: string) {
  const db = await getDb();
  return db
    .collection<KycRequest>("kyc_requests")
    .find({ userId, ...notDeletedFilter })
    .sort({ createdAt: -1 })
    .limit(1)
    .next();
}

export async function listKycRequests(status?: KycRequest["status"]) {
  const db = await getDb();
  return db
    .collection<KycRequest>("kyc_requests")
    .find({
      ...notDeletedFilter,
      ...(status ? { status } : {}),
    })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();
}

export async function insertKycRequest(request: Omit<KycRequest, "_id">) {
  const db = await getDb();
  const result = await db.collection<KycRequest>("kyc_requests").insertOne(request);
  return result.insertedId.toString();
}

export async function reviewKycRequest(input: {
  id: string;
  reviewerId: string;
  status: KycRequest["status"];
  remarks?: string;
}) {
  const db = await getDb();
  return db.collection<KycRequest>("kyc_requests").findOneAndUpdate(
    { _id: new ObjectId(input.id), ...notDeletedFilter },
    {
      $set: {
        status: input.status,
        reviewedBy: input.reviewerId,
        reviewedAt: new Date(),
        remarks: input.remarks,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" },
  );
}
