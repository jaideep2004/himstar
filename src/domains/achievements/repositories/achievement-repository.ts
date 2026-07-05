import { getDb } from "@/lib/db";
import type { AchievementDefinition, UserAchievement } from "../types";

export async function insertAchievementDefinition(def: AchievementDefinition) {
  const db = await getDb();
  const result = await db.collection<AchievementDefinition>("achievement_definitions").insertOne(def);
  return result.insertedId.toString();
}

export async function listAchievementDefinitions() {
  const db = await getDb();
  return db.collection<AchievementDefinition>("achievement_definitions").find({}).sort({ key: 1 }).toArray();
}

export async function unlockAchievement(ua: UserAchievement) {
  const db = await getDb();
  await db.collection<UserAchievement>("user_achievements").insertOne(ua);
}

export async function listUserAchievements(userId: string) {
  const db = await getDb();
  return db.collection<UserAchievement>("user_achievements").find({ userId }).toArray();
}

export async function isAchievementUnlocked(userId: string, key: string) {
  const db = await getDb();
  return db.collection<UserAchievement>("user_achievements").findOne({ userId, achievementKey: key });
}
