import { assertDomain } from "@/lib/errors";

export function assertCanVote(input: {
  hasExistingVote: boolean;
  contestRunning: boolean;
  videoApproved: boolean;
}) {
  assertDomain(input.contestRunning, "Contest is not running.");
  assertDomain(input.videoApproved, "Video is not approved.");
  assertDomain(!input.hasExistingVote, "User already voted in this round.");
}

