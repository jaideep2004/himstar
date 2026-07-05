import { describe, expect, it, vi } from "vitest";

const mockInsert = vi.fn();
const mockList = vi.fn();
const mockUpdateStatus = vi.fn();

vi.mock("../repositories/reward-repository", () => ({
  insertRewardRule: mockInsert,
  listRewardRules: mockList,
  updateRewardRuleStatus: mockUpdateStatus,
}));

describe("reward service", () => {
  it("creates a reward rule", async () => {
    mockInsert.mockResolvedValue("674d3a1b2c5e8f0a12345678");

    const { createRewardRule } = await import("./reward-service");
    const result = await createRewardRule({
      title: "Winner",
      rankFrom: 1,
      rankTo: 1,
      amount: 1000,
    });

    expect(result._id.toString()).toBe("674d3a1b2c5e8f0a12345678");
    expect(mockInsert).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Winner", amount: 1000 }),
    );
  });

  it("rejects invalid input", async () => {
    const { createRewardRule } = await import("./reward-service");
    await expect(createRewardRule({ title: "X" })).rejects.toThrow();
  });

  it("changes status", async () => {
    const fakeDoc = { _id: "abc", title: "Test", status: "paused" };
    mockUpdateStatus.mockResolvedValue(fakeDoc);

    const { changeRewardRuleStatus } = await import("./reward-service");
    const result = await changeRewardRuleStatus("abc", { status: "paused" });
    expect(result).toBe(fakeDoc);
  });

  it("throws on missing rule status update", async () => {
    mockUpdateStatus.mockResolvedValue(null);

    const { changeRewardRuleStatus } = await import("./reward-service");
    await expect(changeRewardRuleStatus("missing", { status: "paused" })).rejects.toThrow("Reward rule not found.");
  });

  it("finds active rewards for a rank", async () => {
    mockList.mockResolvedValue([
      { contestId: "c1", status: "active", rankFrom: 1, rankTo: 3, amount: 500, title: "Top 3" },
      { contestId: "c1", status: "active", rankFrom: 4, rankTo: 10, amount: 100, title: "Consolation" },
      { contestId: "c1", status: "paused", rankFrom: 1, rankTo: 1, amount: 999, title: "Paused" },
      { contestId: "c2", status: "active", rankFrom: 1, rankTo: 1, amount: 1000, title: "Other contest" },
    ]);

    const { findRewardsForRank } = await import("./reward-service");
    const rewards = await findRewardsForRank("c1", 2);

    expect(rewards).toHaveLength(1);
    expect(rewards[0].title).toBe("Top 3");
  });
});
