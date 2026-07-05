import { z } from "zod";

export const createVideoCommentSchema = z.object({
  body: z.string().trim().min(1).max(500),
});
