import type { User, PublicUser } from "../types";

export function toPublicUser(user: User): PublicUser {
  const { passwordHash, _id, ...safeUser } = user;
  void passwordHash;
  return {
    ...safeUser,
    id: _id?.toString() ?? "",
  };
}
