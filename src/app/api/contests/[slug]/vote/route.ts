import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { castVoteSchema } from "@/domains/voting/schemas";
import { castVote } from "@/domains/voting/services/cast-vote-service";
import { jsonError, jsonOk } from "@/lib/http";

export async function POST(request: Request, context: { params: Promise<{ slug: string }> }) {
  try {
    const user = await requirePermission(await getCurrentUser(), "votes.create");
    const { slug } = await context.params;
    const input = castVoteSchema.parse(await request.json());
    const ipAddress = request.headers.get("x-forwarded-for") ?? undefined;
    return jsonOk(
      {
        id: await castVote({
          contestSlug: slug,
          userId: user.id,
          ipAddress,
          ...input,
        }),
      },
      { status: 201 },
    );
  } catch (error) {
    return jsonError(error);
  }
}
