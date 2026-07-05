import type { ObjectId } from "mongodb";

export type AchievementDefinition = {
  _id?: ObjectId;
  key: string;
  title: string;
  description: string;
  icon: string;
  criteria: { type: "enrollment" | "vote" | "win" | "referral" | "kyc"; count: number };
  rewardAmount: number;
};

export type UserAchievement = {
  _id?: ObjectId;
  userId: string;
  achievementKey: string;
  unlockedAt: Date;
};
