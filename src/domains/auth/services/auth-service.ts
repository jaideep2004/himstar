import { ObjectId } from "mongodb";
import { env } from "@/lib/env";
import { createPlainToken, hashToken } from "@/lib/crypto";
import { sendEmail } from "@/lib/email";
import { verifyEmailEmail, resetPasswordEmail } from "@/lib/email-templates";
import { assertDomain } from "@/lib/errors";
import { writeAuditLog } from "@/lib/audit";
import {
  findUserByEmail,
  findUserByPhone,
  insertUser,
  markUserEmailVerified,
  updateUserPassword,
} from "@/domains/users/repositories/user-repository";
import { toPublicUser } from "@/domains/users/services/user-service";
import type { User } from "@/domains/users/types";
import { signSession } from "./jwt";
import { hashPassword, verifyPassword } from "./password";
import {
  consumeAuthToken,
  findValidAuthToken,
  insertAuthToken,
} from "../repositories/auth-token-repository";

export async function registerUser(input: {
  name: string;
  email: string;
  phone: string;
  age: number;
  address: {
    countryCode: string;
    countryName: string;
    stateCode: string;
    stateName: string;
    cityName: string;
    line1?: string;
  };
  contestCategoryInterested: string;
  password: string;
  role: "participant" | "viewer" | "judge";
  ref?: string;
}) {
  assertDomain(!(await findUserByEmail(input.email)), "Email already exists.", 409);
  assertDomain(!(await findUserByPhone(input.phone)), "Phone already exists.", 409);

  const now = new Date();
  const user: Omit<User, "_id"> = {
    name: input.name,
    email: input.email,
    phone: input.phone,
    age: input.age,
    address: input.address,
    contestCategoryInterested: input.contestCategoryInterested,
    passwordHash: await hashPassword(input.password),
    emailVerifiedAt: null,
    googleId: null,
    role: input.role,
    kycStatus: "not_submitted",
    status: "active",
    createdAt: now,
    updatedAt: now,
  };

  const id = await insertUser(user);
  const publicUser = toPublicUser({ ...user, _id: new ObjectId(id) });
  const token = await signSession({
    id,
    email: publicUser.email,
    role: publicUser.role,
    name: publicUser.name,
  });
  const emailToken = await createEmailVerificationToken(id, input.email);
  await sendEmail({
    to: input.email,
    subject: "Verify your Himstar account",
    ...verifyEmailEmail(input.name, `${env.APP_URL}/verify-email?token=${emailToken}`),
  });

  if (input.ref) {
    try {
      const { claimReferral } = await import("@/domains/referrals/services/referral-service");
      await claimReferral({ code: input.ref, referredUserId: id, referredEmail: input.email });
    } catch {
      // Referral claim is best-effort — invalid codes are silently ignored.
    }
  }

  return {
    user: publicUser,
    token,
    devEmailVerificationToken:
      process.env.NODE_ENV === "production" ? undefined : emailToken,
  };
}

export async function loginUser(input: { email: string; password: string }) {
  const user = await findUserByEmail(input.email);
  assertDomain(user, "Invalid email or password.", 401);
  assertDomain(!user.deletedAt, "User account deleted.", 403);
  assertDomain(user.status !== "blocked", "User account blocked.", 403);
  assertDomain(
    await verifyPassword(input.password, user.passwordHash),
    "Invalid email or password.",
    401,
  );

  const publicUser = toPublicUser(user);
  const token = await signSession({
    id: publicUser.id,
    email: publicUser.email,
    role: publicUser.role,
    name: publicUser.name,
  });

  await writeAuditLog({
    actorId: publicUser.id,
    action: "auth.login",
    entityType: "user",
    entityId: publicUser.id,
  });

  return { user: publicUser, token };
}

export async function createEmailVerificationToken(userId: string, email: string) {
  const plainToken = createPlainToken();
  await insertAuthToken({
    userId,
    email,
    type: "email_verification",
    tokenHash: hashToken(plainToken),
    expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24),
    createdAt: new Date(),
  });
  return plainToken;
}

export async function verifyEmailToken(token: string) {
  const record = await findValidAuthToken({
    tokenHash: hashToken(token),
    type: "email_verification",
  });
  assertDomain(record?._id && record.userId, "Invalid or expired verification token.", 400);
  await markUserEmailVerified(record.userId);
  await consumeAuthToken(record._id);
  return { verified: true };
}

export async function requestPasswordReset(email: string) {
  const user = await findUserByEmail(email);
  if (!user?._id) {
    return { queued: true };
  }

  const plainToken = createPlainToken();
  await insertAuthToken({
    userId: user._id.toString(),
    email,
    type: "password_reset",
    tokenHash: hashToken(plainToken),
    expiresAt: new Date(Date.now() + 1000 * 60 * 30),
    createdAt: new Date(),
  });
  await sendEmail({
    to: email,
    subject: "Reset your Himstar password",
    ...resetPasswordEmail(`${env.APP_URL}/reset-password?token=${plainToken}`),
  });

  return {
    queued: true,
    devPasswordResetToken:
      process.env.NODE_ENV === "production" ? undefined : plainToken,
  };
}

export async function resetPassword(input: { token: string; password: string }) {
  const record = await findValidAuthToken({
    tokenHash: hashToken(input.token),
    type: "password_reset",
  });
  assertDomain(record?._id && record.userId, "Invalid or expired reset token.", 400);
  await updateUserPassword(record.userId, await hashPassword(input.password));
  await consumeAuthToken(record._id);
  return { reset: true };
}
