import { ObjectId } from "mongodb";
import { env } from "@/lib/env";
import { sendEmail } from "@/lib/email";
import { welcomeEmail, accountDeletedEmail } from "@/lib/email-templates";
import { assertDomain } from "@/lib/errors";
import { hashPassword } from "@/domains/auth/services/password";
import {
  deleteUser,
  findUserByEmail,
  findUserById,
  findUserByPhone,
  insertUser,
  listUsers,
  updateUserAdministrativeState,
} from "../repositories/user-repository";
import { toPublicUser } from "./user-service";
import type { User } from "../types";
import { writeAuditLog } from "@/lib/audit";

export async function listAdminUsers(input?: { role?: User["role"]; limit?: number }) {
  const users = await listUsers(input);
  return users.map(toPublicUser);
}

export async function createUserByAdmin(input: {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: "participant" | "viewer" | "judge";
}) {
  assertDomain(!(await findUserByEmail(input.email)), "Email already exists.", 409);
  assertDomain(!(await findUserByPhone(input.phone)), "Phone already exists.", 409);

  const now = new Date();
  const user: Omit<User, "_id"> = {
    name: input.name,
    email: input.email,
    phone: input.phone,
    passwordHash: await hashPassword(input.password),
    emailVerifiedAt: now,
    googleId: null,
    role: input.role,
    kycStatus: input.role === "judge" ? "approved" : "not_submitted",
    status: "active",
    createdAt: now,
    updatedAt: now,
  };

  const id = await insertUser(user);
  sendEmail({
    to: input.email,
    subject: "Welcome to Himstar",
    ...welcomeEmail(input.name, `${env.APP_URL}/dashboard`),
  });
  return toPublicUser({ ...user, _id: new ObjectId(id) });
}

export async function updateUserByAdmin(input: {
  id: string;
  actorId: string;
  role?: "participant" | "viewer" | "judge";
  status?: User["status"];
}) {
  const before = await findUserById(input.id);
  assertDomain(before, "User not found.", 404);
  assertDomain(before.role !== "admin", "Admin accounts cannot be changed here.", 403);

  const updated = await updateUserAdministrativeState(input.id, {
    role: input.role,
    status: input.status,
  });
  assertDomain(updated, "User not found.", 404);

  await writeAuditLog({
    actorId: input.actorId,
    action: "users.update",
    entityType: "user",
    entityId: input.id,
    before: { role: before.role, status: before.status },
    after: { role: updated.role, status: updated.status },
  });

  return toPublicUser(updated);
}

export async function deleteUserByAdmin(input: {
  id: string;
  actorId: string;
}) {
  const before = await findUserById(input.id);
  assertDomain(before, "User not found.", 404);
  assertDomain(before.role !== "admin", "Admin accounts cannot be deleted.", 403);

  const deleted = await deleteUser(input.id);
  assertDomain(deleted, "User not found.", 404);

  sendEmail({
    to: before.email,
    subject: "Your Himstar account has been deleted",
    ...accountDeletedEmail(before.name),
  });

  await writeAuditLog({
    actorId: input.actorId,
    action: "users.delete",
    entityType: "user",
    entityId: input.id,
    before: { role: before.role, status: before.status },
    after: { deleted: true },
  });

  return toPublicUser(deleted);
}
