import { z } from "zod";

export const achievementDefinitionSchema = z.object({
  key: z.string().min(2).max(40),
  title: z.string().min(2).max(80),
  description: z.string().min(2).max(300),
  icon: z.string().min(1).max(20),
  criteria: z.object({
    type: z.enum(["enrollment", "vote", "win", "referral", "kyc"]),
    count: z.number().int().min(1),
  }),
  rewardAmount: z.number().min(0).default(0),
});
