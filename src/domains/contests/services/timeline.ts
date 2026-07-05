import { assertDomain } from "@/lib/errors";
import type { ContestRound } from "../types";

export type ContestTimeline = {
  registrationStart: Date;
  registrationEnd: Date;
  contestStart: Date;
  contestEnd: Date;
};

export type RoundTimeline = Pick<
  ContestRound,
  "roundNumber" | "title" | "startAt" | "endAt"
>;

const sameTime = (left: Date, right: Date) => left.getTime() === right.getTime();

export function assertNotPast(date: Date, label: string, now = new Date()) {
  assertDomain(date.getTime() >= now.getTime(), `${label} cannot be in the past.`);
}

export function assertContestTimeline(
  timeline: ContestTimeline,
  options: { requireFuture?: boolean; now?: Date } = {},
) {
  const now = options.now ?? new Date();
  if (options.requireFuture) {
    assertNotPast(timeline.registrationStart, "Registration start", now);
    assertNotPast(timeline.registrationEnd, "Registration end", now);
    assertNotPast(timeline.contestStart, "Contest start", now);
    assertNotPast(timeline.contestEnd, "Contest end", now);
  }

  assertDomain(timeline.registrationStart < timeline.registrationEnd, "Registration dates invalid.");
  assertDomain(timeline.contestStart < timeline.contestEnd, "Contest dates invalid.");
  assertDomain(timeline.registrationEnd <= timeline.contestStart, "Registration must close before contest starts.");

  const milestones = [
    timeline.registrationStart,
    timeline.registrationEnd,
    timeline.contestStart,
    timeline.contestEnd,
  ];
  assertDomain(
    new Set(milestones.map((date) => date.getTime())).size === milestones.length,
    "Timeline milestones must use unique dates.",
  );
}

export function assertRoundTimeline(input: {
  round: Pick<ContestRound, "startAt" | "endAt">;
  contest: ContestTimeline;
  requireFuture?: boolean;
  now?: Date;
}) {
  const now = input.now ?? new Date();
  if (input.requireFuture) {
    assertNotPast(input.round.startAt, "Round start", now);
    assertNotPast(input.round.endAt, "Round end", now);
  }
  assertDomain(input.round.startAt < input.round.endAt, "Round dates invalid.");
  assertDomain(
    input.round.startAt >= input.contest.contestStart && input.round.endAt <= input.contest.contestEnd,
    "Round dates must stay inside contest dates.",
  );
}

export function assertRoundSetIntegrity(rounds: RoundTimeline[]) {
  const numbers = new Set<number>();
  const titles = new Set<string>();

  for (const round of rounds) {
    assertDomain(!numbers.has(round.roundNumber), "Round number already exists.", 409);
    numbers.add(round.roundNumber);

    const titleKey = round.title.trim().toLowerCase();
    assertDomain(!titles.has(titleKey), "Round title already exists.", 409);
    titles.add(titleKey);
  }

  const sorted = [...rounds].sort((left, right) => left.startAt.getTime() - right.startAt.getTime());
  for (let index = 1; index < sorted.length; index += 1) {
    const previous = sorted[index - 1];
    const current = sorted[index];
    assertDomain(!sameTime(previous.startAt, current.startAt), "Round start dates must be unique.");
    assertDomain(!sameTime(previous.endAt, current.endAt), "Round end dates must be unique.");
    assertDomain(previous.endAt <= current.startAt, "Round dates cannot overlap.");
  }
}
