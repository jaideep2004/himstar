import { describe, expect, it, vi } from "vitest";
import { ObjectId } from "mongodb";
import type { WithdrawalRequest } from "../types";

const mockRazorpayPost = vi.fn();

vi.mock("@/lib/providers", () => ({
  getRazorpayClient: vi.fn(() => ({
    api: { post: mockRazorpayPost },
  })),
}));

const envState: { accountNumber: string } = { accountNumber: "" };

vi.mock("@/lib/env", () => ({
  env: {
    get RAZORPAY_ACCOUNT_NUMBER() { return envState.accountNumber; },
    EMAIL_FROM: "test@test.com",
  },
}));

function makeWithdrawal(overrides?: Partial<WithdrawalRequest>): WithdrawalRequest {
  return {
    _id: new ObjectId("674d3a1b2c5e8f0a12345678"),
    method: "upi",
    destination: "user@paytm",
    amount: 500,
    userId: "u1",
    walletId: "w1",
    status: "pending",
    createdAt: new Date(),
    updatedAt: new Date(),
    ...overrides,
  };
}

describe("executePayout", () => {
  it("returns empty when RAZORPAY_ACCOUNT_NUMBER is empty", async () => {
    envState.accountNumber = "";
    mockRazorpayPost.mockReset();
    const { executePayout } = await import("./payout-service");
    const result = await executePayout(makeWithdrawal());
    expect(result).toEqual({});
    expect(mockRazorpayPost).not.toHaveBeenCalled();
  });

  it("calls Razorpay payouts API and returns payoutId", async () => {
    envState.accountNumber = "2323232323";
    mockRazorpayPost.mockReset();
    mockRazorpayPost.mockResolvedValue({ id: "payout_abc123" });
    const { executePayout } = await import("./payout-service");
    const result = await executePayout(makeWithdrawal());
    expect(result).toEqual({ payoutId: "payout_abc123" });
    expect(mockRazorpayPost).toHaveBeenCalledWith(
      expect.objectContaining({
        url: "/v1/payouts",
        data: expect.objectContaining({
          amount: 50000,
          currency: "INR",
          mode: "UPI",
          reference_id: "wd_674d3a1b2c5e8f0a12345678",
        }),
      }),
    );
  });
});
