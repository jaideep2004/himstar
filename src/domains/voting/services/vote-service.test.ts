import { describe, expect, it } from "vitest";
import { assertCanVote } from "./vote-service";

describe("vote service", () => {
  it("blocks duplicate votes", () => {
    expect(() =>
      assertCanVote({
        contestRunning: true,
        videoApproved: true,
        hasExistingVote: true,
      }),
    ).toThrow("User already voted in this round.");
  });

  it("blocks votes before contest running", () => {
    expect(() =>
      assertCanVote({
        contestRunning: false,
        videoApproved: true,
        hasExistingVote: false,
      }),
    ).toThrow("Contest is not running.");
  });
});

