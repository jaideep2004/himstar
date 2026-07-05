import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { listContestCategories } from "@/domains/contests/repositories/contest-category-repository";
import { createContestCategorySchema } from "@/domains/contests/schemas";
import { createContestCategory } from "@/domains/contests/services/category-service";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    await requirePermission(await getCurrentUser(), "contests.manage");
    return jsonOk({ categories: await listContestCategories() });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requirePermission(await getCurrentUser(), "contests.manage");
    const input = createContestCategorySchema.parse(await request.json());
    return jsonOk(
      { category: await createContestCategory({ ...input, actorId: user.id }) },
      { status: 201 },
    );
  } catch (error) {
    return jsonError(error);
  }
}
