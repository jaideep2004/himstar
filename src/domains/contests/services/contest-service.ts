import { writeAuditLog } from "@/lib/audit";
import { env } from "@/lib/env";
import { sendEmail } from "@/lib/email";
import { contestLiveEmail } from "@/lib/email-templates";
import { assertDomain } from "@/lib/errors";
import { insertAnnouncement } from "@/domains/announcements/repositories/announcement-repository";
import {
  deleteContest,
  findContestById,
  findContestBySlug,
  findContestRoundById,
  insertContest,
  insertContestRound,
  listContestRounds,
  softDeleteContestRound,
  updateContest,
  updateContestRound,
  updateContestState,
} from "../repositories/contest-repository";
import type { Contest, ContestRound, ContestState } from "../types";
import { assertContestTransition } from "./state-machine";
import {
  assertContestTimeline,
  assertRoundSetIntegrity,
  assertRoundTimeline,
} from "./timeline";
import { validateScoreWeights } from "./weights";

function assertAgeRange(ageMin?: number, ageMax?: number) {
  assertDomain(
    ageMin === undefined || ageMax === undefined || ageMin <= ageMax,
    "Minimum age cannot exceed maximum age.",
  );
}

export async function createContest(input: Omit<Contest, "_id" | "createdAt" | "updatedAt" | "state">) {
  validateScoreWeights({
    voteWeight: input.defaultVoteWeight,
    judgeWeight: input.defaultJudgeWeight,
    himstarVoteWeight: input.defaultHimstarVoteWeight,
  });
  assertDomain(!(await findContestBySlug(input.slug)), "Contest slug already exists.", 409);
  assertContestTimeline(input, { requireFuture: true });
  assertAgeRange(input.ageMin, input.ageMax);

  const now = new Date();
  return insertContest({
    ...input,
    state: "draft",
    createdAt: now,
    updatedAt: now,
  });
}

export async function createContestRound(input: Omit<ContestRound, "_id" | "state">) {
  const [contest, rounds] = await Promise.all([
    findContestById(input.contestId),
    listContestRounds(input.contestId),
  ]);
  assertDomain(contest, "Contest not found.", 404);
  assertDomain(
    !rounds.some((round) => round.roundNumber === input.roundNumber),
    "Round number already exists.",
    409,
  );
  validateScoreWeights({
    voteWeight: input.voteWeight,
    judgeWeight: input.judgeWeight,
    himstarVoteWeight: input.himstarVoteWeight,
  });
  assertRoundTimeline({
    round: input,
    contest,
    requireFuture: true,
  });
  assertRoundSetIntegrity([...rounds, input]);
  return insertContestRound({
    ...input,
    state: "draft",
  });
}

function assertGuardedContestPatch(input: {
  before: Contest;
  patch: Partial<Contest>;
  now?: Date;
}) {
  const { before, patch } = input;
  const now = input.now ?? new Date();
  const live = ["registration_open", "running"].includes(before.state);

  if (!live) {
    return;
  }

  const scoringTouched =
    patch.defaultVoteWeight !== undefined ||
    patch.defaultJudgeWeight !== undefined ||
    patch.defaultHimstarVoteWeight !== undefined;
  assertDomain(!scoringTouched, "Active contests cannot change scoring weights without a new audited version.", 409);

  const guardedDates: Array<[keyof Pick<Contest, "registrationStart" | "registrationEnd" | "contestStart" | "contestEnd">, string]> = [
    ["registrationStart", "Registration start"],
    ["registrationEnd", "Registration end"],
    ["contestStart", "Contest start"],
    ["contestEnd", "Contest end"],
  ];

  for (const [field, label] of guardedDates) {
    const nextDate = patch[field];
    if (nextDate === undefined) {
      continue;
    }
    assertDomain(nextDate.getTime() >= now.getTime(), `${label} cannot be moved into the past.`, 409);
    assertDomain(before[field].getTime() >= now.getTime(), `${label} has already started or closed.`, 409);
  }
}

export async function updateContestByAdmin(input: {
  contestId: string;
  actorId: string;
  patch: Partial<Contest>;
}) {
  const before = await findContestById(input.contestId);
  assertDomain(before, "Contest not found.", 404);
  assertDomain(!["completed", "archived", "cancelled"].includes(before.state), "Final contests cannot be edited.", 409);

  if (
    input.patch.defaultVoteWeight !== undefined ||
    input.patch.defaultJudgeWeight !== undefined ||
    input.patch.defaultHimstarVoteWeight !== undefined
  ) {
    validateScoreWeights({
      voteWeight: input.patch.defaultVoteWeight ?? before.defaultVoteWeight,
      judgeWeight: input.patch.defaultJudgeWeight ?? before.defaultJudgeWeight,
      himstarVoteWeight: input.patch.defaultHimstarVoteWeight ?? before.defaultHimstarVoteWeight,
    });
  }

  assertAgeRange(input.patch.ageMin ?? before.ageMin, input.patch.ageMax ?? before.ageMax);

  const updated = await updateContest(input.contestId, input.patch);
  assertDomain(updated, "Contest not found.", 404);
  await writeAuditLog({
    actorId: input.actorId,
    action: "contest.update",
    entityType: "contest",
    entityId: input.contestId,
    before: { state: before.state, title: before.title },
    after: input.patch,
  });

  const changedFields = Object.keys(input.patch).join(", ");
  insertAnnouncement({
    title: `Contest Updated: ${updated.title}`,
    body: `Contest "${updated.title}" has been updated (${changedFields}). Check the latest details on the contest page.`,
    audience: "all",
    status: "published",
    createdAt: new Date(),
    updatedAt: new Date(),
  }).catch(() => {});

  if (updated.createdBy) {
    const { findUserById } = await import("@/domains/users/repositories/user-repository");
    const creator = await findUserById(updated.createdBy).catch(() => null);
    if (creator) {
      sendEmail({
        to: creator.email,
        subject: `"${updated.title}" was updated`,
        html: `<p>The contest <strong>${updated.title}</strong> has been updated.</p><p>Changes: ${changedFields}</p>`,
        text: `Contest "${updated.title}" was updated. Changes: ${changedFields}. View it at: ${env.APP_URL}/admin/contests/${updated.slug}`,
      }).catch(() => {});
    }
  }

  return updated;
}

export async function updateContestRoundByAdmin(input: {
  roundId: string;
  patch: Partial<ContestRound>;
}) {
  const before = await findContestRoundById(input.roundId);
  assertDomain(before, "Round not found.", 404);
  const contest = await findContestById(before.contestId);
  assertDomain(contest, "Contest not found.", 404);

  const merged = { ...before, ...input.patch };
  validateScoreWeights({
    voteWeight: merged.voteWeight,
    judgeWeight: merged.judgeWeight,
    himstarVoteWeight: merged.himstarVoteWeight,
  });

  return updateContestRound(input.roundId, input.patch);
}

export async function deleteContestByAdmin(input: {
  contestId: string;
  actorId: string;
  reason: string;
}) {
  const before = await findContestById(input.contestId);
  assertDomain(before, "Contest not found.", 404);
  assertDomain(!["registration_open", "running", "completed"].includes(before.state), "Active contests cannot be deleted.", 409);

  const deleted = await deleteContest(input.contestId);
  assertDomain(deleted, "Contest not found.", 404);
  await writeAuditLog({
    actorId: input.actorId,
    action: "contest.delete",
    entityType: "contest",
    entityId: input.contestId,
    before: { state: before.state, title: before.title },
    after: { deleted: true, reason: input.reason },
  });
  return { ...deleted, deleted: true };
}

export async function deleteContestRoundByAdmin(input: {
  roundId: string;
  actorId: string;
}) {
  const before = await findContestRoundById(input.roundId);
  assertDomain(before, "Round not found.", 404);

  const deleted = await softDeleteContestRound(input.roundId);
  assertDomain(deleted, "Round not found.", 404);

  await writeAuditLog({
    actorId: input.actorId,
    action: "contest.round.delete",
    entityType: "contest_round",
    entityId: input.roundId,
    before: { title: before.title, roundNumber: before.roundNumber },
    after: { deletedAt: deleted.deletedAt },
  });

  return deleted;
}

export async function transitionContestState(input: {
  contestId: string;
  actorId: string;
  from: ContestState;
  to: ContestState;
}) {
  assertContestTransition(input.from, input.to);
  const updated = await updateContestState(input.contestId, input.to);
  assertDomain(updated, "Contest not found.", 404);
  await writeAuditLog({
    actorId: input.actorId,
    action: "contest.transition",
    entityType: "contest",
    entityId: input.contestId,
    before: { state: input.from },
    after: { state: input.to },
  });

  if (input.to === "registration_open") {
    const now = new Date();
    const patch: Partial<Contest> = {};
    if (!updated.registrationStart || updated.registrationStart < now) {
      patch.registrationStart = now;
    }
    if (!updated.registrationEnd || updated.registrationEnd <= now) {
      patch.registrationEnd = new Date(now.getTime() + 7 * 86400000);
    }
    if (Object.keys(patch).length > 0) {
      updateContest(input.contestId, patch).catch(() => {});
    }

    const rounds = await listContestRounds(input.contestId);
    for (const round of rounds) {
      if (round.state === "draft") {
        updateContestRound(round._id!.toString(), { state: "open" }).catch(() => {});
      }
    }

    if (updated.createdBy) {
      const { findUserById } = await import("@/domains/users/repositories/user-repository");
      const creator = await findUserById(updated.createdBy);
      if (creator) {
        sendEmail({
          to: creator.email,
          subject: `"${updated.title}" is now live!`,
          ...contestLiveEmail(updated.title, `${env.APP_URL}/contests/${updated.slug}`),
        });
      }
    }
  }

  return updated;
}
