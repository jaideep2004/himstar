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

export type KycRequestWithUser = KycRequest & { userName?: string };

export async function listKycRequests(status?: KycRequest["status"]) {
  const db = await getDb();
  const requests = await db
    .collection<KycRequest>("kyc_requests")
    .find({
      ...notDeletedFilter,
      ...(status ? { status } : {}),
    })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();

  const userIds = [...new Set(requests.map((r) => r.userId))];
  const userObjectIds = userIds.map((id) => { try { return new ObjectId(id); } catch { return null; } }).filter(Boolean) as ObjectId[];
  const users = userObjectIds.length
    ? await db.collection("users").find<{ _id: ObjectId; name: string }>({ _id: { $in: userObjectIds } }).toArray()
    : [];
  const nameByUserId = new Map(users.map((u) => [u._id.toString(), u.name]));

  return requests.map((r) => ({ ...r, userName: nameByUserId.get(r.userId) })) as KycRequestWithUser[];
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
