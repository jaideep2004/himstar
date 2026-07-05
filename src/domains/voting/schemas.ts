import { z } from "zod";

export const castVoteSchema = z.object({
  roundId: z.string().min(1),
  participantId: z.string().min(1),
  deviceHash: z.string().optional(),
});

