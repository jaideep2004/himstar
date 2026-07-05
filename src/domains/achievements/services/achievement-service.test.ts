import { describe, expect, it, vi } from "vitest";

const mockListDefs = vi.fn();
const mockListUser = vi.fn();
const mockIsUnlocked = vi.fn();
const mockUnlock = vi.fn();

vi.mock("../repositories/achievement-repository", () => ({
  listAchievementDefinitions: mockListDefs,
  listUserAchievements: mockListUser,
  isAchievementUnlocked: mockIsUnlocked,
  unlockAchievement: mockUnlock,
}));

describe("achievement service", () => {
  it("returns achievements with unlocked status", async () => {
    mockListDefs.mockResolvedValue([
      { key: "first_enroll", title: "First Steps", criteria: { type: "enrollment", count: 1 } },
      { key: "kyc_done", title: "KYC", criteria: { type: "kyc", count: 1 } },
    ]);
    mockListUser.mockResolvedValue([
      { userId: "u1", achievementKey: "first_enroll", unlockedAt: new Date("2025-01-01") },
    ]);

    const { getUserAchievements } = await import("./achievement-service");
    const result = await getUserAchievements("u1");

    expect(result[0].unlocked).toBe(true);
    expect(result[1].unlocked).toBe(false);
  });

  it("unlocks achievement when criteria met", async () => {
    mockListDefs.mockResolvedValue([
      { key: "first_enroll", criteria: { type: "enrollment", count: 1 } },
    ]);
    mockIsUnlocked.mockResolvedValue(null);
    mockUnlock.mockResolvedValue(undefined);

    const { checkAndUnlock } = await import("./achievement-service");
    await checkAndUnlock("u1", "enrollment", 1);
    expect(mockUnlock).toHaveBeenCalledWith(
      expect.objectContaining({ userId: "u1", achievementKey: "first_enroll" }),
    );
  });
});
