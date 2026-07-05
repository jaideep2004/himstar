import { describe, expect, it } from "vitest";
import { assertContestTransition } from "./state-machine";

describe("contest state machine", () => {
  it("allows valid transition", () => {
    expect(() => assertContestTransition("draft", "published")).not.toThrow();
  });

  it("blocks invalid transition", () => {
    expect(() => assertContestTransition("draft", "running")).toThrow(
      "Invalid contest transition: draft -> running.",
    );
  });
});

