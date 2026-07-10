import { assertDomain } from "@/lib/errors";
import type { ContestState } from "../types";

export const contestTransitions: Record<ContestState, ContestState[]> = {
  draft: ["registration_open", "published", "cancelled"],
  published: ["registration_open", "cancelled"],
  registration_open: ["registration_closed", "cancelled"],
  registration_closed: ["running", "cancelled"],
  running: ["completed", "cancelled"],
  completed: ["archived"],
  archived: [],
  cancelled: ["archived"],
};

export function assertContestTransition(from: ContestState, to: ContestState) {
  assertDomain(
    contestTransitions[from].includes(to),
    `Invalid contest transition: ${from} -> ${to}.`,
  );
}

