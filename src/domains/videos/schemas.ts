import { z } from "zod";

export const videoUploadUrlSchema = z.object({
  contestId: z.string().min(1),
  roundId: z.string().min(1),
  fileName: z.string().min(3),
  mimeType: z.enum(["video/mp4", "video/quicktime", "video/webm"]),
  sizeBytes: z.number().min(1),
  durationSeconds: z.number().min(1),
});

export const submitVideoSchema = z.object({
  contestId: z.string().min(1),
  roundId: z.string().min(1),
  videoUrl: z.url(),
  thumbnailUrl: z.url().optional(),
  durationSeconds: z.number().min(30).max(90),
});

export const moderateVideoSchema = z.object({
  status: z.enum(["approved", "rejected", "blocked"]),
  rejectionReason: z.string().max(500).optional(),
});

