import { z } from "zod";

export const cmsPageSchema = z.object({
  slug: z.string().min(2),
  title: z.string().min(2),
  body: z.string().min(1),
  status: z.enum(["draft", "published"]).default("draft"),
});

export const cmsBannerSchema = z.object({
  title: z.string().min(2),
  imageUrl: z.url(),
  href: z.url().optional(),
  active: z.boolean().default(true),
});

