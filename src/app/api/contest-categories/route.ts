import { listContestCategories } from "@/domains/contests/repositories/contest-category-repository";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    return jsonOk({
      categories: await listContestCategories({ status: "active" }),
    });
  } catch (error) {
    return jsonError(error);
  }
}
