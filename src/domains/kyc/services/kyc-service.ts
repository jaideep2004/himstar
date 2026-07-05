import { writeAuditLog } from "@/lib/audit";
import { assertDomain } from "@/lib/errors";
import { updateUserKycStatus } from "@/domains/users/repositories/user-repository";
import {
  findLatestKycByUserId,
  insertKycRequest,
  reviewKycRequest,
} from "../repositories/kyc-repository";

export async function submitKyc(input: {
  userId: string;
  aadhaarFrontUrl: string;
  aadhaarBackUrl: string;
  ageProofUrl?: string;
}) {
  const latest = await findLatestKycByUserId(input.userId);
  assertDomain(
    !latest || ["rejected", "resubmission_required"].includes(latest.status),
    "KYC already submitted.",
    409,
  );

  const now = new Date();
  const id = await insertKycRequest({
    userId: input.userId,
    aadhaarFrontUrl: input.aadhaarFrontUrl,
    aadhaarBackUrl: input.aadhaarBackUrl,
    ageProofUrl: input.ageProofUrl,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  });

  await updateUserKycStatus(input.userId, "pending");
  return { id, status: "pending" as const };
}

export async function reviewKyc(input: {
  id: string;
  actorId: string;
  status: "approved" | "rejected" | "resubmission_required";
  remarks?: string;
}) {
  const reviewed = await reviewKycRequest({
    id: input.id,
    reviewerId: input.actorId,
    status: input.status,
    remarks: input.remarks,
  });
  assertDomain(reviewed, "KYC request not found.", 404);

  await updateUserKycStatus(
    reviewed.userId,
    input.status,
  );
  await writeAuditLog({
    actorId: input.actorId,
    action: "kyc.review",
    entityType: "kyc_request",
    entityId: input.id,
    after: { status: input.status, remarks: input.remarks },
  });

  return reviewed;
}
