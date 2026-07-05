import { describe, expect, it } from "vitest";
import {
  assertContestTimeline,
  assertRoundSetIntegrity,
} from "./timeline";

const now = new Date("2026-06-30T00:00:00.000Z");

describe("contest timeline", () => {
  it("blocks past contest dates on create", () => {
    expect(() =>
      assertContestTimeline(
        {
          registrationStart: new Date("2026-06-29T00:00:00.000Z"),
          registrationEnd: new Date("2026-07-01T00:00:00.000Z"),
          contestStart: new Date("2026-07-02T00:00:00.000Z"),
          contestEnd: new Date("2026-07-03T00:00:00.000Z"),
        },
        { requireFuture: true, now },
      ),
    ).toThrow("Registration start cannot be in the past.");
  });

  it("blocks duplicate timeline milestones", () => {
    expect(() =>
      assertContestTimeline({
        registrationStart: new Date("2026-07-01T00:00:00.000Z"),
        registrationEnd: new Date("2026-07-02T00:00:00.000Z"),
        contestStart: new Date("2026-07-02T00:00:00.000Z"),
        contestEnd: new Date("2026-07-04T00:00:00.000Z"),
      }),
    ).toThrow("Timeline milestones must use unique dates.");
  });

  it("blocks duplicate and overlapping rounds", () => {
    expect(() =>
      assertRoundSetIntegrity([
        {
          roundNumber: 1,
          title: "Audition",
          startAt: new Date("2026-07-05T00:00:00.000Z"),
          endAt: new Date("2026-07-10T00:00:00.000Z"),
        },
        {
          roundNumber: 2,
          title: "Finale",
          startAt: new Date("2026-07-09T00:00:00.000Z"),
          endAt: new Date("2026-07-12T00:00:00.000Z"),
        },
      ]),
    ).toThrow("Round dates cannot overlap.");
  });
});
