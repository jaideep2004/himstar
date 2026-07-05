export function GET() {
  return Response.json({
    ok: true,
    service: "himstar",
    modules: [
      "auth",
      "kyc",
      "contests",
      "rounds",
      "payments",
      "wallet",
      "videos",
      "voting",
      "judging",
      "leaderboard",
      "notifications",
      "audit",
    ],
  });
}

