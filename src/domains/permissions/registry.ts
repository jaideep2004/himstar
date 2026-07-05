import type { UserRole } from "@/domains/auth/types";

export type Permission =
  | "users.read"
  | "users.manage"
  | "kyc.review"
  | "contests.manage"
  | "contests.enroll"
  | "videos.moderate"
  | "videos.upload"
  | "votes.create"
  | "comments.create"
  | "judging.score"
  | "quiz.manage"
  | "quiz.play"
  | "wallet.withdraw"
  | "wallet.approveWithdrawal"
  | "analytics.read"
  | "cms.manage"
  | "rewards.read"
  | "rewards.manage";

export const rolePermissions: Record<UserRole, Permission[]> = {
  admin: [
    "users.read",
    "users.manage",
    "kyc.review",
    "contests.manage",
    "videos.moderate",
    "wallet.approveWithdrawal",
    "analytics.read",
    "cms.manage",
    "quiz.manage",
    "comments.create",
    "rewards.read",
    "rewards.manage",
  ],
  participant: [
    "contests.enroll",
    "videos.upload",
    "votes.create",
    "comments.create",
    "wallet.withdraw",
    "quiz.play",
  ],
  viewer: ["votes.create", "comments.create"],
  judge: ["judging.score", "votes.create", "comments.create"],
};

export function can(role: UserRole, permission: Permission) {
  return rolePermissions[role].includes(permission);
}
