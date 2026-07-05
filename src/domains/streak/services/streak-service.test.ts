import { describe, expect, it, vi, beforeEach } from "vitest";

const mockFindRecord = vi.fn();
const mockInsertRecord = vi.fn();
const mockListRecent = vi.fn();

vi.mock("../repositories/streak-repository", () => ({
  findStreakRecord: mockFindRecord,
  insertStreakRecord: mockInsertRecord,
  listRecentStreakRecords: mockListRecent,
}));

describe("streak service", () => {
  beforeEach(() => {
    mockFindRecord.mockReset();
    mockInsertRecord.mockReset();
    mockListRecent.mockReset();
  });

  it("records activity once per day", async () => {
    mockFindRecord.mockResolvedValue({ userId: "u1", date: "2026-07-04" });

    const { recordActivity } = await import("./streak-service");
    const result = await recordActivity("u1");
    expect(result.recorded).toBe(false);
    expect(mockInsertRecord).not.toHaveBeenCalled();
  });

  it("returns zero streak for no records", async () => {
    mockListRecent.mockResolvedValue([]);

    const { getStreak } = await import("./streak-service");
    const result = await getStreak("u1");

    expect(result.currentStreak).toBe(0);
    expect(result.longestStreak).toBe(0);
  });
});
