import { ObjectId } from "mongodb";
import { assertDomain } from "@/lib/errors";
import {
  findContestCategoryBySlug,
  insertContestCategory,
  softDeleteContestCategory,
  updateContestCategory,
} from "../repositories/contest-category-repository";
import type { ContestCategory } from "../types";

export async function createContestCategory(input: {
  name: string;
  slug: string;
  description?: string;
  status: ContestCategory["status"];
  sortOrder: number;
  actorId: string;
}) {
  assertDomain(
    !(await findContestCategoryBySlug(input.slug)),
    "Category slug already exists.",
    409,
  );

  const now = new Date();
  const id = await insertContestCategory({
    name: input.name,
    slug: input.slug,
    description: input.description,
    status: input.status,
    sortOrder: input.sortOrder,
    createdAt: now,
    createdBy: input.actorId,
    updatedAt: now,
  });

  return {
    id,
    name: input.name,
    slug: input.slug,
    status: input.status,
    sortOrder: input.sortOrder,
  };
}

export async function updateContestCategoryByAdmin(input: {
  id: string;
  patch: Partial<ContestCategory>;
}) {
  if (input.patch.slug) {
    const existing = await findContestCategoryBySlug(input.patch.slug);
    assertDomain(
      !existing?._id || existing._id.toString() === input.id,
      "Category slug already exists.",
      409,
    );
  }

  const updated = await updateContestCategory(input.id, input.patch);
  assertDomain(updated, "Category not found.", 404);
  return {
    ...updated,
    id: updated._id?.toString() ?? new ObjectId(input.id).toString(),
  };
}

export async function deleteContestCategory(input: {
  id: string;
  actorId: string;
}) {
  const deleted = await softDeleteContestCategory(input.id, input.actorId);
  assertDomain(deleted, "Category not found.", 404);
  return { id: input.id };
}
