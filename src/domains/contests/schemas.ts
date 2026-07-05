import { z } from "zod";

export const createContestSchema = z.object({
  title: z.string().min(3),
  slug: z
    .string()
    .min(3)
    .regex(/^[a-z0-9-]+$/),
  description: z.string().min(3),
  category: z
    .string()
    .min(2)
    .regex(/^[a-z0-9-]+$/)
    .default("video"),
  entryFee: z.number().min(0),
  prizePool: z.number().min(0),
  ageMin: z.number().min(1).optional(),
  ageMax: z.number().min(1).optional(),
  slotsLimit: z.number().min(1).optional(),
  defaultVoteWeight: z.number().min(0).max(100).default(70),
  defaultJudgeWeight: z.number().min(0).max(100).default(20),
  defaultHimstarVoteWeight: z.number().min(0).max(100).default(10),
  judgeEnabled: z.boolean().default(true),
  judgeIds: z.array(z.string()).default([]),
  registrationStart: z.coerce.date(),
  registrationEnd: z.coerce.date(),
  contestStart: z.coerce.date(),
  contestEnd: z.coerce.date(),
  rules: z.array(z.string()).default([]),
  terms: z.string().optional(),
  bannerUrl: z.url().optional(),
  heroImageUrl: z.url().optional(),
});

export const updateContestSchema = createContestSchema.partial();

export const transitionContestSchema = z.object({
  to: z.enum([
    "draft",
    "published",
    "registration_open",
    "registration_closed",
    "running",
    "completed",
    "archived",
    "cancelled",
  ]),
});

export const createContestRoundSchema = z.object({
  roundNumber: z.number().min(1),
  title: z.string().min(2),
  startAt: z.coerce.date(),
  endAt: z.coerce.date(),
  voteWeight: z.number().min(0).max(100),
  judgeWeight: z.number().min(0).max(100),
  himstarVoteWeight: z.number().min(0).max(100).default(10),
  eliminationRule: z.object({
    type: z.enum(["top_n", "percentage", "manual"]),
    value: z.number().min(1).optional(),
  }),
});

export const updateContestRoundSchema = createContestRoundSchema
  .partial()
  .extend({
    state: z.enum(["draft", "open", "locked", "scoring", "completed"]).optional(),
  });

export const createContestCategorySchema = z.object({
  name: z.string().min(2).max(80),
  slug: z
    .string()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9-]+$/),
  description: z.string().max(240).optional(),
  status: z.enum(["active", "archived"]).default("active"),
  sortOrder: z.number().int().min(0).default(100),
});

export const updateContestCategorySchema = createContestCategorySchema.partial();
