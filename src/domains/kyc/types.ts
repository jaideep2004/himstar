import type { ObjectId } from "mongodb";
import type { SoftDeleteFields } from "@/lib/soft-delete";

export type KycStatus = "pending" | "approved" | "rejected" | "resubmission_required";

export type KycRequest = SoftDeleteFields & {
  _id?: ObjectId;
  userId: string;
  aadhaarFrontUrl: string;
  aadhaarBackUrl: string;
  ageProofUrl?: string;
  status: KycStatus;
  reviewedBy?: string;
  reviewedAt?: Date;
  remarks?: string;
  createdAt: Date;
  updatedAt: Date;
};
