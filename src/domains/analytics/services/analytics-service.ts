import { getDb } from "@/lib/db";

export type AnalyticsSummary = {
  users: number;
  contests: number;
  videos: number;
  votes: number;
  revenue: number;
};

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const db = await getDb();
  const [users, contests, videos, votes, revenueRows] = await Promise.all([
    db.collection("users").countDocuments(),
    db.collection("contests").countDocuments(),
    db.collection("videos").countDocuments(),
    db.collection("votes").countDocuments(),
    db
      .collection("transactions")
      .aggregate<{ revenue: number }>([
        { $match: { status: "captured" } },
        { $group: { _id: null, revenue: { $sum: "$amount" } } },
      ])
      .toArray(),
  ]);

  return {
    users,
    contests,
    videos,
    votes,
    revenue: revenueRows[0]?.revenue ?? 0,
  };
}

