import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { findLatestKycByUserId } from "@/domains/kyc/repositories/kyc-repository";
import { submitKycSchema } from "@/domains/kyc/schemas";
import { submitKyc } from "@/domains/kyc/services/kyc-service";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    const user = await requirePermission(await getCurrentUser(), "contests.enroll");
    return jsonOk({ kyc: await findLatestKycByUserId(user.id) });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requirePermission(await getCurrentUser(), "contests.enroll");
    const input = submitKycSchema.parse(await request.json());
    const result = await submitKyc({ userId: user.id, ...input });
    return jsonOk(result, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
