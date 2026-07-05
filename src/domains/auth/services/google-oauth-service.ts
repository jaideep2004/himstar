import { ObjectId } from "mongodb";
import { env } from "@/lib/env";
import { createPlainToken, hashToken } from "@/lib/crypto";
import { assertDomain } from "@/lib/errors";
import {
  findUserByEmail,
  findUserByGoogleId,
  insertUser,
  markUserEmailVerified,
} from "@/domains/users/repositories/user-repository";
import { toPublicUser } from "@/domains/users/services/user-service";
import type { User } from "@/domains/users/types";
import { hashPassword } from "./password";
import { signSession } from "./jwt";
import {
  consumeAuthToken,
  findValidAuthToken,
  insertAuthToken,
} from "../repositories/auth-token-repository";

type GoogleProfile = {
  sub: string;
  email: string;
  email_verified: boolean;
  name: string;
  picture?: string;
};

export async function createGoogleAuthUrl() {
  assertDomain(env.GOOGLE_CLIENT_ID, "GOOGLE_CLIENT_ID missing.");
  const state = createPlainToken(24);
  await insertAuthToken({
    type: "google_oauth_state",
    tokenHash: hashToken(state),
    expiresAt: new Date(Date.now() + 1000 * 60 * 10),
    createdAt: new Date(),
  });

  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: `${env.APP_URL}/api/auth/google/callback`,
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
}

export async function completeGoogleLogin(input: { code: string; state: string }) {
  assertDomain(env.GOOGLE_CLIENT_ID, "GOOGLE_CLIENT_ID missing.");
  assertDomain(env.GOOGLE_CLIENT_SECRET, "GOOGLE_CLIENT_SECRET missing.");
  const stateRecord = await findValidAuthToken({
    type: "google_oauth_state",
    tokenHash: hashToken(input.state),
  });
  assertDomain(stateRecord?._id, "Invalid Google OAuth state.", 400);

  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code: input.code,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: `${env.APP_URL}/api/auth/google/callback`,
      grant_type: "authorization_code",
    }),
  });
  assertDomain(tokenResponse.ok, "Google token exchange failed.", 400);
  const tokenData = (await tokenResponse.json()) as { access_token: string };

  const profileResponse = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
    headers: { authorization: `Bearer ${tokenData.access_token}` },
  });
  assertDomain(profileResponse.ok, "Google profile fetch failed.", 400);
  const profile = (await profileResponse.json()) as GoogleProfile;

  let user = await findUserByGoogleId(profile.sub);
  user ??= await findUserByEmail(profile.email);

  if (!user?._id) {
    const now = new Date();
    const doc: Omit<User, "_id"> = {
      name: profile.name,
      email: profile.email,
      phone: `google:${profile.sub}`,
      passwordHash: await hashPassword(createPlainToken()),
      emailVerifiedAt: profile.email_verified ? now : null,
      googleId: profile.sub,
      avatar: profile.picture,
      role: "participant",
      kycStatus: "not_submitted",
      status: "active",
      createdAt: now,
      updatedAt: now,
    };
    const id = await insertUser(doc);
    user = { ...doc, _id: new ObjectId(id) };
  } else if (profile.email_verified) {
    await markUserEmailVerified(user._id.toString());
  }

  await consumeAuthToken(stateRecord._id);
  const publicUser = toPublicUser(user);
  return signSession({
    id: publicUser.id,
    email: publicUser.email,
    role: publicUser.role,
    name: publicUser.name,
  });
}
