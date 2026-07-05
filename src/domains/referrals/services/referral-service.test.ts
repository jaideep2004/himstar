import { describe, expect, it, vi } from "vitest";

const mockFindByCode = vi.fn();
const mockFindByUser = vi.fn();
const mockInsertCode = vi.fn();
const mockInsertEvent = vi.fn();
const mockListEvents = vi.fn();

vi.mock("../repositories/referral-repository", () => ({
  findReferralCode: mockFindByCode,
  findReferralCodeByUser: mockFindByUser,
  insertReferralCode: mockInsertCode,
  insertReferralEvent: mockInsertEvent,
  listReferralEventsByReferrer: mockListEvents,
}));

describe("referral service", () => {
  it("returns existing code for user", async () => {
    mockFindByUser.mockResolvedValue({ userId: "u1", code: "ABC123", createdAt: new Date() });

    const { getOrCreateReferralCode } = await import("./referral-service");
    const result = await getOrCreateReferralCode("u1");
    expect(result.code).toBe("ABC123");
    expect(mockInsertCode).not.toHaveBeenCalled();
  });

  it("creates new code when none exists", async () => {
    mockFindByUser.mockResolvedValue(null);
    mockFindByCode.mockResolvedValue(null);
    mockInsertCode.mockResolvedValue("674d3a1b2c5e8f0a12345678");

    const { getOrCreateReferralCode } = await import("./referral-service");
    const result = await getOrCreateReferralCode("u2");
    expect(result.code).toBeTruthy();
    expect(mockInsertCode).toHaveBeenCalled();
  });

  it("claims a referral", async () => {
    mockFindByCode.mockResolvedValue({ userId: "referrer1", code: "REF123" });
    mockInsertEvent.mockResolvedValue("abc123");

    const { claimReferral } = await import("./referral-service");
    const result = await claimReferral({ code: "REF123", referredUserId: "newuser1", referredEmail: "new@test.com" });
    expect(result.eventId).toBe("abc123");
  });

  it("rejects self-referral", async () => {
    mockFindByCode.mockResolvedValue({ userId: "sameuser", code: "SELF" });

    const { claimReferral } = await import("./referral-service");
    await expect(claimReferral({ code: "SELF", referredUserId: "sameuser", referredEmail: "x@y.com" })).rejects.toThrow("Cannot refer yourself");
  });

  it("rejects invalid code", async () => {
    mockFindByCode.mockResolvedValue(null);

    const { claimReferral } = await import("./referral-service");
    await expect(claimReferral({ code: "INVALID", referredUserId: "u1", referredEmail: "a@b.com" })).rejects.toThrow("Invalid referral code");
  });
});
