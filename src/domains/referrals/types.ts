import type { ObjectId } from "mongodb";

export type ReferralCode = {
  _id?: ObjectId;
  userId: string;
  code: string;
  createdAt: Date;
};

export type ReferralRewardStatus = "pending" | "credited" | "expired";

export type ReferralEvent = {
  _id?: ObjectId;
  referrerId: string;
  referredUserId: string;
  referredEmail: string;
  status: ReferralRewardStatus;
  rewardAmount: number;
  createdAt: Date;
};
