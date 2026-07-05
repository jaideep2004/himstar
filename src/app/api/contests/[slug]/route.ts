import {
  findContestBySlug,
  listContestRounds,
} from "@/domains/contests/repositories/contest-repository";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await context.params;
    const contest = await findContestBySlug(slug);
    return jsonOk({
      contest,
      rounds: contest?._id ? await listContestRounds(contest._id.toString()) : [],
    });
  } catch (error) {
    return jsonError(error);
  }
}
