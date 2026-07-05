import { z } from "zod";

export const submitKycSchema = z.object({
  aadhaarFrontUrl: z.url(),
  aadhaarBackUrl: z.url(),
  ageProofUrl: z.url().optional(),
});

export const reviewKycSchema = z.object({
  status: z.enum(["approved", "rejected", "resubmission_required"]),
  remarks: z.string().max(500).optional(),
});

