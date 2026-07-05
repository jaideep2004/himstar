import {
  validateScoreWeights,
  type ScoreWeights,
} from "@/domains/contests/services/weights";

export function calculateFinalScore(input: {
  voteScore: number;
  judgeScore: number;
  himstarScore: number;
  weights: ScoreWeights;
}) {
  const weights = validateScoreWeights(input.weights);
  return (
    input.voteScore * weights.voteWeight +
    input.judgeScore * weights.judgeWeight +
    input.himstarScore * weights.himstarVoteWeight
  ) / 100;
}
