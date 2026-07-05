import { SignJWT, jwtVerify } from "jose";
import { env } from "@/lib/env";
import type { SessionUser } from "../types";

const encoder = new TextEncoder();

function secret() {
  return encoder.encode(env.JWT_SECRET);
}

export async function signSession(user: SessionUser) {
  return new SignJWT(user)
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(user.id)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secret());
}

export async function verifySession(token: string): Promise<SessionUser> {
  const { payload } = await jwtVerify(token, secret());
  return {
    id: String(payload.id),
    email: String(payload.email),
    role: payload.role as SessionUser["role"],
    name: String(payload.name),
  };
}

