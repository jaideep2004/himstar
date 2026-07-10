import { z } from "zod";

export const rewardRuleCreateSchema = z
  .object({
    title: z.string().min(3).max(120),
    scope: z.enum(["contest", "round"]).default("contest"),
    contestId: z.string().optional(),
    roundId: z.string().optional(),
    rankFrom: z.number().int().min(1),
    rankTo: z.number().int().min(1),
    rewardType: z.enum(["cash", "goodie", "appliance", "other"]).default("cash"),
    amount: z.number().min(0).default(0),
    itemName: z.string().max(120).optional(),
    itemValue: z.number().min(0).optional(),
    goodieImageUrl: z.string().min(1).optional(),
    status: z.enum(["active", "paused", "archived"]).default("active"),
    notes: z.string().max(500).optional(),
  })
  .refine((value) => value.rankTo >= value.rankFrom, {
    message: "rankTo must be greater than or equal to rankFrom.",
  })
  .refine((value) => value.scope === "contest" || Boolean(value.roundId), {
    message: "roundId is required for round reward rules.",
  })
  .refine((value) => value.rewardType === "cash" || Boolean(value.itemName), {
    message: "itemName is required for non-cash rewards.",
  });

export const rewardRuleUpdateSchema = z.object({
  status: z.enum(["active", "paused", "archived"]),
});
