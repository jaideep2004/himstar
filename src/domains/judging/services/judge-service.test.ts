import { describe, expect, it } from "vitest";
import { buildJudgeScore } from "./judge-service";

describe("judge service", () => {
  it("totals criteria score", () => {
    const score = buildJudgeScore({
      judgeId: "judge",
      contestId: "contest",
      roundId: "round",
      participantId: "participant",
      creativity: 80,
      presentation: 70,
      confidence: 90,
      talent: 85,
    });

    expect(score.totalScore).toBe(325);
  });
});

