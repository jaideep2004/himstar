import { z } from "zod";

export const upsertHimstarScoreSchema = z.object({
  contestId: z.string().min(1),
  roundId: z.string().min(1),
  participantId: z.string().min(1),
  score: z.number().min(0).max(100),
  note: z.string().max(300).optional(),
});
