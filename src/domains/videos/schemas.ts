import { z } from "zod";

export const submitVideoSchema = z.object({
  contestId: z.string().min(1),
  roundId: z.string().min(1),
  videoUrl: z.string().min(1),
  thumbnailUrl: z.string().min(1).optional(),
  durationSeconds: z.number().min(30).max(90),
});

export const moderateVideoSchema = z.object({
  status: z.enum(["approved", "rejected", "blocked"]),
  rejectionReason: z.string().max(500).optional(),
});

