import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { notDeletedFilter } from "@/lib/soft-delete";
import type { ContestCategory, ContestCategoryStatus } from "../types";

export async function listContestCategories(input?: {
  status?: ContestCategoryStatus;
}) {
  const db = await getDb();
  return db
    .collection<ContestCategory>("contest_categories")
    .find({
      ...notDeletedFilter,
      ...(input?.status ? { status: input.status } : {}),
    })
    .sort({ sortOrder: 1, name: 1 })
    .limit(200)
    .toArray();
}

export async function findContestCategoryBySlug(slug: string) {
  const db = await getDb();
  return db
    .collection<ContestCategory>("contest_categories")
    .findOne({ slug, ...notDeletedFilter });
}

export async function insertContestCategory(
  category: Omit<ContestCategory, "_id">,
) {
  const db = await getDb();
  const result = await db
    .collection<ContestCategory>("contest_categories")
    .insertOne(category);
  return result.insertedId.toString();
}

export async function updateContestCategory(
  id: string,
  patch: Partial<ContestCategory>,
) {
  const db = await getDb();
  return db.collection<ContestCategory>("contest_categories").findOneAndUpdate(
    { _id: new ObjectId(id), ...notDeletedFilter },
    { $set: { ...patch, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
}

export async function softDeleteContestCategory(
  id: string,
  actorId: string,
) {
  const db = await getDb();
  return db.collection<ContestCategory>("contest_categories").findOneAndUpdate(
    { _id: new ObjectId(id), ...notDeletedFilter },
    { $set: { deletedAt: new Date(), deletedBy: actorId, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
}
