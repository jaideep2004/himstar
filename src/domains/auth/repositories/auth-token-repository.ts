import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import type { AuthToken, AuthTokenType } from "../types-token";

export async function insertAuthToken(token: AuthToken) {
  const db = await getDb();
  const result = await db.collection<AuthToken>("auth_tokens").insertOne(token);
  return result.insertedId.toString();
}

export async function findValidAuthToken(input: {
  tokenHash: string;
  type: AuthTokenType;
}) {
  const db = await getDb();
  return db.collection<AuthToken>("auth_tokens").findOne({
    tokenHash: input.tokenHash,
    type: input.type,
    consumedAt: { $in: [null, undefined] },
    expiresAt: { $gt: new Date() },
  });
}

export async function consumeAuthToken(id: ObjectId) {
  const db = await getDb();
  await db
    .collection<AuthToken>("auth_tokens")
    .updateOne({ _id: id }, { $set: { consumedAt: new Date() } });
}

