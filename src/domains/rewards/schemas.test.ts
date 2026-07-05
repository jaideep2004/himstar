import { describe, expect, it } from "vitest";
import { rewardRuleCreateSchema } from "./schemas";

describe("reward schemas", () => {
  it("parses scoped cash rewards", () => {
    const parsed = rewardRuleCreateSchema.parse({
      title: "Winner cash",
      scope: "contest",
      contestId: "contest-1",
      rankFrom: 1,
      rankTo: 1,
      rewardType: "cash",
      amount: 10000,
    });

    expect(parsed.scope).toBe("contest");
    expect(parsed.rewardType).toBe("cash");
  });

  it("requires round id for round rewards", () => {
    expect(() =>
      rewardRuleCreateSchema.parse({
        title: "Round prize",
        scope: "round",
        rankFrom: 1,
        rankTo: 3,
        rewardType: "goodie",
        itemName: "Merch kit",
      }),
    ).toThrow("roundId is required for round reward rules.");
  });

  it("requires item name for non-cash rewards", () => {
    expect(() =>
      rewardRuleCreateSchema.parse({
        title: "Appliance prize",
        scope: "contest",
        rankFrom: 1,
        rankTo: 1,
        rewardType: "appliance",
      }),
    ).toThrow("itemName is required for non-cash rewards.");
  });
});
