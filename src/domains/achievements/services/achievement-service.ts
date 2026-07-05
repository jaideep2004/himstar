import { getDb } from "@/lib/db";
import type { AchievementDefinition, UserAchievement } from "../types";
import {
  listAchievementDefinitions,
  listUserAchievements,
  unlockAchievement,
  isAchievementUnlocked,
} from "../repositories/achievement-repository";

export async function getAllDefinitions() {
  return listAchievementDefinitions();
}

export async function getUserAchievements(userId: string) {
  const [definitions, unlocked] = await Promise.all([
    listAchievementDefinitions(),
    listUserAchievements(userId),
  ]);
  const unlockedKeys = new Set(unlocked.map((u) => u.achievementKey));
  return definitions.map((def) => ({
    ...def,
    unlocked: unlockedKeys.has(def.key),
    unlockedAt: unlocked.find((u) => u.achievementKey === def.key)?.unlockedAt ?? null,
  }));
}

export async function checkAndUnlock(userId: string, type: AchievementDefinition["criteria"]["type"], currentCount: number) {
  const definitions = await listAchievementDefinitions();
  for (const def of definitions) {
    if (def.criteria.type !== type) continue;
    if (currentCount < def.criteria.count) continue;
    const already = await isAchievementUnlocked(userId, def.key);
    if (already) continue;
    const ua: UserAchievement = { userId, achievementKey: def.key, unlockedAt: new Date() };
    await unlockAchievement(ua);
  }
}

export async function seedDefaultDefinitions() {
  const existing = await listAchievementDefinitions();
  if (existing.length > 0) return;

  const defaults: AchievementDefinition[] = [
    { key: "first_enroll", title: "First Steps", description: "Enroll in your first contest", icon: "🎯", criteria: { type: "enrollment", count: 1 }, rewardAmount: 0 },
    { key: "five_enroll", title: "Contest Lover", description: "Enroll in 5 contests", icon: "🔥", criteria: { type: "enrollment", count: 5 }, rewardAmount: 0 },
    { key: "first_vote", title: "Voice Your Opinion", description: "Cast your first vote", icon: "🗳️", criteria: { type: "vote", count: 1 }, rewardAmount: 0 },
    { key: "first_win", title: "First Victory", description: "Win your first contest", icon: "🏆", criteria: { type: "win", count: 1 }, rewardAmount: 0 },
    { key: "kyc_done", title: "Verified Identity", description: "Complete KYC verification", icon: "🛡️", criteria: { type: "kyc", count: 1 }, rewardAmount: 0 },
    { key: "first_referral", title: "Social Butterfly", description: "Refer your first friend", icon: "👥", criteria: { type: "referral", count: 1 }, rewardAmount: 0 },
  ];
  for (const def of defaults) {
    await (await getDb()).collection<AchievementDefinition>("achievement_definitions").insertOne(def);
  }
}
