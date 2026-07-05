import { describe, expect, it } from "vitest";
import { createContestSchema, createContestRoundSchema } from "./schemas";

describe("contest schemas", () => {
  it("parses contest creation payload with defaults", () => {
    const parsed = createContestSchema.parse({
      title: "Himstar Mega Talent",
      slug: "himstar-mega-talent",
      description: "Contest for video creators",
      entryFee: 499,
      prizePool: 250000,
      registrationStart: "2026-06-01",
      registrationEnd: "2026-07-01",
      contestStart: "2026-07-05",
      contestEnd: "2026-08-15",
    });

    expect(parsed.category).toBe("video");
    expect(parsed.defaultVoteWeight).toBe(70);
    expect(parsed.defaultJudgeWeight).toBe(20);
    expect(parsed.defaultHimstarVoteWeight).toBe(10);
  });

  it("parses contest round payload", () => {
    const parsed = createContestRoundSchema.parse({
      roundNumber: 1,
      title: "Audition",
      startAt: "2026-07-05",
      endAt: "2026-07-20",
      voteWeight: 80,
      judgeWeight: 10,
      himstarVoteWeight: 10,
      eliminationRule: { type: "top_n", value: 100 },
    });

    expect(parsed.eliminationRule.type).toBe("top_n");
  });
});
