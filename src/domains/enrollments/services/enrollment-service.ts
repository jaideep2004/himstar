import { assertDomain } from "@/lib/errors";
import { findContestById } from "@/domains/contests/repositories/contest-repository";
import type { Contest } from "@/domains/contests/types";
import { findUserById } from "@/domains/users/repositories/user-repository";
import { sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { insertEnrollment, findEnrollment } from "../repositories/enrollment-repository";

export function assertEnrollmentEligibility(input: {
  contest: Contest;
  userKycStatus: string;
  hasExistingEnrollment: boolean;
  now?: Date;
}) {
  const now = input.now ?? new Date();

  if (input.contest.state !== "registration_open") {
    const msgs: Record<string, string> = {
      draft: "Contest is in draft. Not yet open for registrations.",
      published: "Contest is announced but registration has not started yet.",
      registration_closed: "Registration period has ended.",
      running: "Contest is already running. Registration is closed.",
      completed: "Contest has ended. Registration is no longer available.",
      archived: "Contest has been archived.",
      cancelled: "Contest was cancelled.",
    };
    assertDomain(false, msgs[input.contest.state] ?? "Registration is not open.");
  }

  if (now < input.contest.registrationStart) {
    assertDomain(false, `Registration opens on ${input.contest.registrationStart.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}.`);
  }

  if (now > input.contest.registrationEnd) {
    assertDomain(false, "Registration window has closed.");
  }

  assertDomain(input.userKycStatus === "approved", "KYC approval required. Please complete KYC verification first.");
  assertDomain(!input.hasExistingEnrollment, "You are already enrolled in this contest.");
}

async function notifyEnrollment(contest: Contest, userId: string) {
  const user = await findUserById(userId).catch(() => null);
  if (!user) return;

  sendEmail({
    to: user.email,
    subject: `Enrolled in "${contest.title}"`,
    html: `<p>You have successfully enrolled in <strong>${contest.title}</strong>.</p><p>Visit the contest page to submit your entry: <a href="${env.APP_URL}/contests/${contest.slug}">${contest.title}</a></p>`,
    text: `You have successfully enrolled in "${contest.title}". Visit: ${env.APP_URL}/contests/${contest.slug}`,
  }).catch(() => {});

  if (env.ADMIN_SEED_EMAIL) {
    sendEmail({
      to: env.ADMIN_SEED_EMAIL,
      subject: `New enrollment: ${contest.title}`,
      html: `<p>A new user enrolled in <strong>${contest.title}</strong>.</p><p>User: ${user.name ?? userId} (${user.email})</p>`,
      text: `New enrollment in "${contest.title}" by ${user.name ?? userId}.`,
    }).catch(() => {});
  }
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
  let enrollmentId: string;
  if (existing?._id) {
    enrollmentId = existing._id.toString();
  } else {
    const now = new Date();
    enrollmentId = await insertEnrollment({
      contestId: input.contestId,
      userId: input.userId,
      paymentId: input.paymentId,
      status: "registered",
      joinedAt: now,
      createdAt: now,
      updatedAt: now,
    });
  }

  const contest = await findContestById(input.contestId);
  if (contest) {
    notifyEnrollment(contest, input.userId).catch(() => {});
  }

  return enrollmentId;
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
