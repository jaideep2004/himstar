import { assertDomain } from "@/lib/errors";
import { findContestById } from "@/domains/contests/repositories/contest-repository";
import type { Contest } from "@/domains/contests/types";
import { findUserById } from "@/domains/users/repositories/user-repository";
import { insertEnrollment, findEnrollment } from "../repositories/enrollment-repository";

export function assertEnrollmentEligibility(input: {
  contest: Contest;
  userKycStatus: string;
  hasExistingEnrollment: boolean;
  now?: Date;
}) {
  const now = input.now ?? new Date();
  assertDomain(input.contest.state === "registration_open", "Registration is not open.");
  assertDomain(
    now >= input.contest.registrationStart && now <= input.contest.registrationEnd,
    "Registration window is closed.",
  );
  assertDomain(input.userKycStatus === "approved", "KYC approval required.");
  assertDomain(!input.hasExistingEnrollment, "Already enrolled.");
}

export async function createRegisteredEnrollment(input: {
  contestId: string;
  userId: string;
  paymentId: string;
}) {
  const existing = await findEnrollment({
    contestId: input.contestId,
    userId: input.userId,
  });
  if (existing?._id) {
    return existing._id.toString();
  }
  const now = new Date();
  return insertEnrollment({
    contestId: input.contestId,
    userId: input.userId,
    paymentId: input.paymentId,
    status: "registered",
    joinedAt: now,
    createdAt: now,
    updatedAt: now,
  });
}

export async function validateEnrollmentRequest(input: {
  contestId: string;
  userId: string;
}) {
  const [contest, user, existing] = await Promise.all([
    findContestById(input.contestId),
    findUserById(input.userId),
    findEnrollment(input),
  ]);
  assertDomain(contest, "Contest not found.", 404);
  assertDomain(user, "User not found.", 404);
  assertEnrollmentEligibility({
    contest,
    userKycStatus: user.kycStatus,
    hasExistingEnrollment: Boolean(existing),
  });
  return { contest, user };
}
