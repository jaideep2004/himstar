import { ObjectId } from "mongodb";
import { assertDomain } from "@/lib/errors";
import {
  insertRewardRule,
  listRewardRules,
  updateRewardRuleStatus,
} from "../repositories/reward-repository";
import { rewardRuleCreateSchema } from "../schemas";
import type { RewardRule } from "../types";

export async function createRewardRule(input: unknown) {
  const parsed = rewardRuleCreateSchema.parse(input);
  const rule: Omit<RewardRule, "_id"> = {
    ...parsed,
    createdAt: new Date(),
    updatedAt: new Date(),
  };
  const id = await insertRewardRule(rule);
  return { ...rule, _id: new ObjectId(id) };
}

export async function getAllRewardRules(limit = 100) {
  return listRewardRules(limit);
}

export async function changeRewardRuleStatus(id: string, input: { status: RewardRule["status"] }) {
  const updated = await updateRewardRuleStatus(id, input.status);
  assertDomain(updated, "Reward rule not found.", 404);
  return updated;
}

export async function findRewardsForRank(contestId: string, rank: number) {
  const rules = await listRewardRules();
  return rules.filter(
    (r) =>
      r.status === "active" &&
      r.contestId === contestId &&
      rank >= r.rankFrom &&
      rank <= r.rankTo,
  );
}
