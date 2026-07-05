import { describe, expect, it } from "vitest";
import { assertEnrollmentEligibility } from "./enrollment-service";
import type { Contest } from "@/domains/contests/types";

const contest: Contest = {
  title: "Mega",
  slug: "mega",
  description: "Mega contest",
  entryFee: 499,
  prizePool: 10000,
  registrationStart: new Date("2026-01-01"),
  registrationEnd: new Date("2026-02-01"),
  contestStart: new Date("2026-02-02"),
  contestEnd: new Date("2026-03-01"),
  state: "registration_open",
  defaultVoteWeight: 70,
  defaultJudgeWeight: 20,
  defaultHimstarVoteWeight: 10,
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe("enrollment eligibility", () => {
  it("allows approved KYC during registration", () => {
    expect(() =>
      assertEnrollmentEligibility({
        contest,
        userKycStatus: "approved",
        hasExistingEnrollment: false,
        now: new Date("2026-01-15"),
      }),
    ).not.toThrow();
  });

  it("blocks duplicate enrollment", () => {
    expect(() =>
      assertEnrollmentEligibility({
        contest,
        userKycStatus: "approved",
        hasExistingEnrollment: true,
        now: new Date("2026-01-15"),
      }),
    ).toThrow("Already enrolled.");
  });
});
