import { assertDomain } from "@/lib/errors";

export type ScoreWeights = {
  voteWeight: number;
  judgeWeight: number;
  himstarVoteWeight: number;
};

export function validateScoreWeights(weights: ScoreWeights) {
  assertDomain(weights.voteWeight >= 0, "Vote weight cannot be negative.");
  assertDomain(weights.judgeWeight >= 0, "Judge weight cannot be negative.");
  assertDomain(weights.himstarVoteWeight >= 0, "Himstar vote weight cannot be negative.");
  assertDomain(
    weights.voteWeight + weights.judgeWeight + weights.himstarVoteWeight === 100,
    "Vote, judge, and Himstar vote weights must total 100.",
  );
  return weights;
}
