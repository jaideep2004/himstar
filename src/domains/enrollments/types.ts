import type { ObjectId } from "mongodb";

export type EnrollmentStatus = "pending_payment" | "registered" | "cancelled";

export type ContestParticipant = {
  _id?: ObjectId;
  contestId: string;
  userId: string;
  paymentId?: string;
  status: EnrollmentStatus;
  joinedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
};

