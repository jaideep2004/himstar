import { getDb } from "@/lib/db";
import type { ReferralCode, ReferralEvent } from "../types";

export async function insertReferralCode(code: ReferralCode) {
  const db = await getDb();
  const result = await db.collection<ReferralCode>("referral_codes").insertOne(code);
  return result.insertedId.toString();
}

export async function findReferralCode(code: string) {
  const db = await getDb();
  return db.collection<ReferralCode>("referral_codes").findOne({ code });
}

export async function findReferralCodeByUser(userId: string) {
  const db = await getDb();
  return db.collection<ReferralCode>("referral_codes").findOne({ userId });
}

export async function insertReferralEvent(event: ReferralEvent) {
  const db = await getDb();
  const result = await db.collection<ReferralEvent>("referral_events").insertOne(event);
  return result.insertedId.toString();
}

export async function listReferralEventsByReferrer(referrerId: string) {
  const db = await getDb();
  return db
    .collection<ReferralEvent>("referral_events")
    .find({ referrerId })
    .sort({ createdAt: -1 })
    .toArray();
}

export async function countReferralEventsByReferrer(referrerId: string) {
  const db = await getDb();
  return db.collection<ReferralEvent>("referral_events").countDocuments({ referrerId });
}
