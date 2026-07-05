import { ObjectId } from "mongodb";
import { describe, expect, it } from "vitest";
import { toPublicUser } from "./user-service";

describe("user service", () => {
  it("removes password hash from public user", () => {
    const user = toPublicUser({
      _id: new ObjectId("000000000000000000000001"),
      name: "Aman",
      email: "aman@example.com",
      phone: "9999999999",
      passwordHash: "secret",
      role: "participant",
      kycStatus: "pending",
      status: "active",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    expect(user.id).toBe("000000000000000000000001");
    expect("passwordHash" in user).toBe(false);
  });
});
