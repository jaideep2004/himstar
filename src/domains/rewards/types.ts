import type { ObjectId } from "mongodb";

export type RewardRuleStatus = "active" | "paused" | "archived";
export type RewardRuleScope = "contest" | "round";
export type RewardType = "cash" | "goodie" | "appliance" | "other";

export type RewardRule = {
  _id?: ObjectId;
  title: string;
  scope: RewardRuleScope;
  contestId?: string;
  roundId?: string;
  rankFrom: number;
  rankTo: number;
  rewardType: RewardType;
  amount: number;
  itemName?: string;
  itemValue?: number;
  goodieImageUrl?: string;
  status: RewardRuleStatus;
  notes?: string;
  createdAt: Date;
  createdBy?: string;
  updatedAt: Date;
};
