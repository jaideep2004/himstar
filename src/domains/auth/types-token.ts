import type { ObjectId } from "mongodb";

export type AuthTokenType = "email_verification" | "password_reset" | "google_oauth_state";

export type AuthToken = {
  _id?: ObjectId;
  userId?: string;
  email?: string;
  type: AuthTokenType;
  tokenHash: string;
  expiresAt: Date;
  consumedAt?: Date | null;
  createdAt: Date;
};

