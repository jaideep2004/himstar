import { z } from "zod";

export const verifyEmailSchema = z.object({
  token: z.string().min(16),
});

export const forgotPasswordSchema = z.object({
  email: z.email().toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(16),
  password: z.string().min(8),
});

