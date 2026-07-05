import { describe, expect, it } from "vitest";
import { calculateFinalScore } from "./score-service";

describe("leaderboard score", () => {
  it("uses configurable public, judge, and Himstar weights", () => {
    expect(
      calculateFinalScore({
        voteScore: 90,
        judgeScore: 60,
        himstarScore: 100,
        weights: { voteWeight: 70, judgeWeight: 20, himstarVoteWeight: 10 },
      }),
    ).toBe(85);
  });
});
