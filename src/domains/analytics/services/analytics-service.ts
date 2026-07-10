import { getDb } from "@/lib/db";

export type AnalyticsSummary = {
  users: number;
  contests: number;
  videos: number;
  votes: number;
  revenue: number;
  kycPending: number;
  kycApproved: number;
  kycRejected: number;
};

export async function getAnalyticsSummary(): Promise<AnalyticsSummary> {
  const db = await getDb();
  const [users, contests, videos, votes, revenueRows, kycGroups] = await Promise.all([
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
    db
      .collection("kyc_requests")
      .aggregate<{ _id: string; count: number }>([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ])
      .toArray(),
  ]);

  const kycMap = Object.fromEntries(kycGroups.map((g) => [g._id, g.count]));

  return {
    users,
    contests,
    videos,
    votes,
    revenue: revenueRows[0]?.revenue ?? 0,
    kycPending: kycMap.pending ?? 0,
    kycApproved: kycMap.approved ?? 0,
    kycRejected: kycMap.rejected ?? 0,
  };
}

