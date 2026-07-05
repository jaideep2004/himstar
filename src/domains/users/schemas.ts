import { z } from "zod";

export const registerUserSchema = z.object({
  name: z.string().min(2),
  email: z.email().toLowerCase(),
  phone: z.string().min(8),
  age: z.number().int().min(1).max(120),
  address: z.object({
    countryCode: z.string().min(2),
    countryName: z.string().min(2),
    stateCode: z.string().min(1),
    stateName: z.string().min(1),
    cityName: z.string().min(1),
    line1: z.string().max(240).optional(),
  }),
  contestCategoryInterested: z.string().min(2),
  password: z.string().min(8),
  role: z.enum(["participant", "viewer", "judge"]).default("participant"),
  ref: z.string().min(4).max(20).optional(),
});

export const loginSchema = z.object({
  email: z.email().toLowerCase(),
  password: z.string().min(1),
});

export const adminCreateUserSchema = z.object({
  name: z.string().min(2),
  email: z.email().toLowerCase(),
  phone: z.string().min(8),
  password: z.string().min(8),
  role: z.enum(["participant", "viewer", "judge"]),
});

export const adminUpdateUserSchema = z
  .object({
    role: z.enum(["participant", "viewer", "judge"]).optional(),
    status: z.enum(["active", "blocked"]).optional(),
  })
  .refine((value) => value.role || value.status, {
    message: "At least one user field is required.",
  });

export const userProfileUpdateSchema = z.object({
  name: z.string().min(2).optional(),
  phone: z.string().min(8).optional(),
  age: z.number().int().min(1).max(120).optional(),
  address: z
    .object({
      countryCode: z.string().min(2).optional(),
      countryName: z.string().min(2).optional(),
      stateCode: z.string().min(1).optional(),
      stateName: z.string().min(1).optional(),
      cityName: z.string().min(1).optional(),
      line1: z.string().max(240).optional(),
    })
    .optional(),
  contestCategoryInterested: z.string().min(2).optional(),
  preferences: z
    .object({
      language: z.string().min(2).max(20).optional(),
      emailNotifications: z.boolean().optional(),
      smsNotifications: z.boolean().optional(),
      publicProfile: z.boolean().optional(),
    })
    .optional(),
});
