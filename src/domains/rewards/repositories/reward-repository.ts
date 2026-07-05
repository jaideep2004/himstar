import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import type { RewardRule } from "../types";

export async function insertRewardRule(rule: Omit<RewardRule, "_id">) {
  const db = await getDb();
  const result = await db.collection<RewardRule>("reward_rules").insertOne(rule);
  return result.insertedId.toString();
}

export async function listRewardRules(limit = 100) {
  const db = await getDb();
  return db.collection<RewardRule>("reward_rules").find({}).sort({ updatedAt: -1 }).limit(limit).toArray();
}

export async function updateRewardRuleStatus(id: string, status: RewardRule["status"]) {
  const db = await getDb();
  return db.collection<RewardRule>("reward_rules").findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: { status, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
}
