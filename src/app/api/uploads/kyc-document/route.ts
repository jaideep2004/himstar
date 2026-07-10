import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { saveKycFile } from "@/domains/uploads/services/kyc-upload-service";
import { assertDomain } from "@/lib/errors";
import { jsonError, jsonOk } from "@/lib/http";

export async function POST(request: Request) {
  try {
    const user = await requirePermission(await getCurrentUser(), "contests.enroll");
    const form = await request.formData();
    const file = form.get("file");

    assertDomain(file instanceof File, "File is required.", 400);

    return jsonOk(await saveKycFile({ userId: user.id, file }), { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
