import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { kycUploadRequestSchema } from "@/domains/uploads/schemas";
import { createKycUploadUrl } from "@/domains/uploads/services/kyc-upload-service";
import { jsonError, jsonOk } from "@/lib/http";

export async function POST(request: Request) {
  try {
    const user = await requirePermission(await getCurrentUser(), "contests.enroll");
    const input = kycUploadRequestSchema.parse(await request.json());
    return jsonOk(await createKycUploadUrl({ userId: user.id, ...input }));
  } catch (error) {
    return jsonError(error);
  }
}
