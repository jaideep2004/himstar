import { uploadBlob } from "@/lib/blob-storage";
import { assertDomain } from "@/lib/errors";

export async function saveKycFile(input: {
  userId: string;
  file: File;
}) {
  const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
  const maxSizeBytes = 5 * 1024 * 1024;

  assertDomain(allowedTypes.has(input.file.type), "Upload JPG, PNG, WEBP, or PDF only.", 400);
  assertDomain(input.file.size <= maxSizeBytes, "File must be 5 MB or smaller.", 400);

  return uploadBlob(input.file, `kyc/${input.userId}`);
}
