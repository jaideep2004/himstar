import { z } from "zod";

export const createQuizQuestionSchema = z.object({
  contestId: z.string().min(1),
  roundId: z.string().min(1).optional(),
  prompt: z.string().min(3),
  type: z.enum(["text", "image", "audio", "video"]).default("text"),
  mediaUrl: z.string().url().optional(),
  options: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
      }),
    )
    .min(2),
  correctOptionId: z.string().min(1),
  points: z.number().int().min(1).max(100).default(1),
  timeLimitSeconds: z.number().int().min(5).max(300).default(30),
});

export const createQuizRoomSchema = z.object({
  contestId: z.string().min(1),
  roundId: z.string().min(1).optional(),
  code: z.string().min(4).max(24),
  startsAt: z.coerce.date().optional(),
});

export const startQuizAttemptSchema = z.object({
  contestId: z.string().min(1),
  roundId: z.string().min(1).optional(),
  roomId: z.string().min(1).optional(),
});

export const submitQuizAttemptSchema = z.object({
  answers: z
    .array(
      z.object({
        questionId: z.string().min(1),
        selectedOptionId: z.string().min(1),
      }),
    )
    .min(1),
});
