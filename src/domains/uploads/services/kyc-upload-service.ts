import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env } from "@/lib/env";
import { assertDomain } from "@/lib/errors";
import { getS3Client } from "@/lib/providers";

export async function createKycUploadUrl(input: {
  userId: string;
  fileName: string;
  mimeType: string;
  documentSide: "aadhaar_front" | "aadhaar_back" | "age_proof";
}) {
  assertDomain(env.AWS_S3_BUCKET, "AWS_S3_BUCKET missing.");
  const extension = input.fileName.split(".").pop()?.toLowerCase() ?? "bin";
  const key = `kyc/${input.userId}/${input.documentSide}-${Date.now()}.${extension}`;
  const command = new PutObjectCommand({
    Bucket: env.AWS_S3_BUCKET,
    Key: key,
    ContentType: input.mimeType,
  });

  return {
    key,
    publicUrl: `https://${env.AWS_S3_BUCKET}.s3.${env.AWS_REGION}.amazonaws.com/${key}`,
    uploadUrl: await getSignedUrl(getS3Client(), command, { expiresIn: 60 * 5 }),
  };
}

