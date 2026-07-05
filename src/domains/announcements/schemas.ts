import { z } from "zod";

export const announcementCreateSchema = z.object({
  title: z.string().min(3).max(120),
  body: z.string().min(10).max(1000),
  audience: z.enum(["all", "participant", "viewer", "judge", "admin"]),
  status: z.enum(["draft", "published", "archived"]).default("draft"),
  publishAt: z.string().optional(),
});

export const announcementUpdateSchema = z.object({
  status: z.enum(["draft", "published", "archived"]),
});
