import { z } from "zod";

export const submitJudgeScoreSchema = z.object({
  contestId: z.string().min(1),
  roundId: z.string().min(1),
  participantId: z.string().min(1),
  creativity: z.number().min(0).max(100),
  presentation: z.number().min(0).max(100),
  confidence: z.number().min(0).max(100),
  talent: z.number().min(0).max(100),
  feedback: z.string().max(1000).optional(),
});

