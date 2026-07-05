import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { listKycRequests } from "@/domains/kyc/repositories/kyc-repository";
import { reviewKycSchema } from "@/domains/kyc/schemas";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";
import { z } from "zod";

const kycStatusFilterSchema = reviewKycSchema.shape.status.optional();

export async function GET(request: Request) {
  try {
    await requirePermission(await getCurrentUser(), "kyc.review");
    const rawStatus = new URL(request.url).searchParams.get("status") ?? undefined;
    const status = z.union([kycStatusFilterSchema, z.literal("pending")]).optional().parse(rawStatus);
    const requests = await listKycRequests(status);
    return jsonOk({ requests });
  } catch (error) {
    return jsonError(error);
  }
}
