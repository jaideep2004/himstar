import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { notDeletedFilter } from "@/lib/soft-delete";
import type { User } from "../types";

export async function findUserByEmail(email: string) {
  const db = await getDb();
  return db.collection<User>("users").findOne({ email, ...notDeletedFilter });
}

export async function findUserByGoogleId(googleId: string) {
  const db = await getDb();
  return db.collection<User>("users").findOne({ googleId, ...notDeletedFilter });
}

export async function findUserByPhone(phone: string) {
  const db = await getDb();
  return db.collection<User>("users").findOne({ phone, ...notDeletedFilter });
}

export async function findUserById(id: string) {
  const db = await getDb();
  return db.collection<User>("users").findOne({
    _id: new ObjectId(id),
    ...notDeletedFilter,
  });
}

export async function listUsers(input?: { role?: User["role"]; limit?: number }) {
  const db = await getDb();
  const filter = {
    ...notDeletedFilter,
    ...(input?.role ? { role: input.role } : {}),
  };

  return db
    .collection<User>("users")
    .find(filter)
    .sort({ createdAt: -1 })
    .limit(input?.limit ?? 100)
    .toArray();
}

export async function insertUser(user: Omit<User, "_id">) {
  const db = await getDb();
  const result = await db.collection<User>("users").insertOne(user);
  return result.insertedId.toString();
}

export async function markUserEmailVerified(userId: string) {
  const db = await getDb();
  await db.collection<User>("users").updateOne(
    { _id: new ObjectId(userId), ...notDeletedFilter },
    { $set: { emailVerifiedAt: new Date(), updatedAt: new Date() } },
  );
}

export async function updateUserPassword(userId: string, passwordHash: string) {
  const db = await getDb();
  await db.collection<User>("users").updateOne(
    { _id: new ObjectId(userId), ...notDeletedFilter },
    { $set: { passwordHash, updatedAt: new Date() } },
  );
}

export async function updateUserKycStatus(
  userId: string,
  kycStatus: User["kycStatus"],
) {
  const db = await getDb();
  await db.collection<User>("users").updateOne(
    { _id: new ObjectId(userId), ...notDeletedFilter },
    { $set: { kycStatus, updatedAt: new Date() } },
  );
}

export async function updateUserAdministrativeState(
  userId: string,
  patch: Pick<Partial<User>, "role" | "status">,
) {
  const db = await getDb();
  return db.collection<User>("users").findOneAndUpdate(
    { _id: new ObjectId(userId), ...notDeletedFilter },
    { $set: { ...patch, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
}

export async function deleteUser(id: string) {
  const db = await getDb();
  return db.collection<User>("users").findOneAndDelete({
    _id: new ObjectId(id),
    ...notDeletedFilter,
  });
}

export async function updateUserProfile(userId: string, patch: Partial<User>) {
  const db = await getDb();
  return db.collection<User>("users").findOneAndUpdate(
    { _id: new ObjectId(userId), ...notDeletedFilter },
    { $set: { ...patch, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
}
