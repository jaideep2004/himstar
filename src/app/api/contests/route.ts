import { listContests } from "@/domains/contests/repositories/contest-repository";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    return jsonOk({ contests: await listContests() });
  } catch (error) {
    return jsonError(error);
  }
}

