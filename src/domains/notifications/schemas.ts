import { z } from "zod";

export const notificationTemplateSchema = z.object({
  key: z.enum([
    "kyc.approved",
    "kyc.rejected",
    "contest.started",
    "video.approved",
    "winner.declared",
    "withdrawal.approved",
  ]),
  channel: z.enum(["email", "sms", "push", "in_app"]),
  subject: z.string().optional(),
  body: z.string().min(1),
  variables: z.array(z.string()).default([]),
  enabled: z.boolean().default(true),
});

