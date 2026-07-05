export type UserRole = "admin" | "participant" | "viewer" | "judge";

export type SessionUser = {
  id: string;
  email: string;
  role: UserRole;
  name: string;
};

