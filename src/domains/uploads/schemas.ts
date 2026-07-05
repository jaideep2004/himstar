import { z } from "zod";

export const kycUploadRequestSchema = z.object({
  fileName: z.string().min(3),
  mimeType: z.enum(["image/jpeg", "image/png", "image/webp", "application/pdf"]),
  documentSide: z.enum(["aadhaar_front", "aadhaar_back", "age_proof"]),
});

