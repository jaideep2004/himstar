import type { ObjectId } from "mongodb";
import type { UserRole } from "@/domains/auth/types";
import type { SoftDeleteFields } from "@/lib/soft-delete";

export type UserStatus = "active" | "blocked";
export type UserKycStatus =
  | "not_submitted"
  | "pending"
  | "approved"
  | "rejected"
  | "resubmission_required";

export type User = SoftDeleteFields & {
  _id?: ObjectId;
  name: string;
  email: string;
  phone: string;
  age?: number;
  address?: {
    countryCode?: string;
    countryName?: string;
    stateCode?: string;
    stateName?: string;
    cityName?: string;
    line1?: string;
  };
  contestCategoryInterested?: string;
  preferences?: {
    language?: string;
    emailNotifications?: boolean;
    smsNotifications?: boolean;
    publicProfile?: boolean;
  };
  passwordHash: string;
  emailVerifiedAt?: Date | null;
  googleId?: string | null;
  avatar?: string;
  role: UserRole;
  kycStatus: UserKycStatus;
  walletId?: string;
  status: UserStatus;
  createdAt: Date;
  updatedAt: Date;
};

export type PublicUser = Omit<User, "passwordHash"> & {
  id: string;
};
