import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { listContests } from "@/domains/contests/repositories/contest-repository";
import { createContestSchema } from "@/domains/contests/schemas";
import { createContest } from "@/domains/contests/services/contest-service";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    await requirePermission(await getCurrentUser(), "contests.manage");
    return jsonOk({ contests: await listContests() });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requirePermission(await getCurrentUser(), "contests.manage");
    const input = createContestSchema.parse(await request.json());
    const id = await createContest({ ...input, createdBy: user.id });
    return jsonOk({ id }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}

