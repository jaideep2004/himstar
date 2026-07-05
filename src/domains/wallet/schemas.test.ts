import { describe, expect, it } from "vitest";
import { createWithdrawalSchema } from "./schemas";

describe("wallet schemas", () => {
  it("requires positive withdrawal amount", () => {
    expect(() =>
      createWithdrawalSchema.parse({
        walletId: "wallet",
        amount: 0,
        method: "upi",
        destination: "user@upi",
      }),
    ).toThrow();
  });
});

