import { getDb } from "./db";

export type AuditAction =
  | "auth.login"
  | "contest.update"
  | "contest.delete"
  | "contest.transition"
  | "contest.round.update"
  | "contest.round.delete"
  | "users.update"
  | "users.delete"
  | "wallet.ledger.append"
  | "permission.denied"
  | "video.moderation"
  | "kyc.review"
  | "quiz.submit";

export type AuditLog = {
  actorId: string;
  action: AuditAction;
  entityType: string;
  entityId: string;
  before?: unknown;
  after?: unknown;
  metadata?: Record<string, unknown>;
  createdAt: Date;
};

export async function writeAuditLog(entry: Omit<AuditLog, "createdAt">) {
  const db = await getDb();
  await db.collection<AuditLog>("audit_logs").insertOne({
    ...entry,
    createdAt: new Date(),
  });
}

export async function listAuditLogs(limit = 100) {
  const db = await getDb();
  return db
    .collection<AuditLog>("audit_logs")
    .find({})
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();
}
