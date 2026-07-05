import { getLeaderboard } from "@/domains/leaderboard/services/leaderboard-service";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ contestId: string; roundId: string }> },
) {
  const { contestId, roundId } = await context.params;
  const encoder = new TextEncoder();
  let lastPayload = "";

  const stream = new ReadableStream({
    async start(controller) {
      async function push() {
        const leaderboard = await getLeaderboard({ contestId, roundId });
        const payload = JSON.stringify({ leaderboard });
        if (payload !== lastPayload) {
          controller.enqueue(encoder.encode(`event: leaderboard\ndata: ${payload}\n\n`));
          lastPayload = payload;
        }
      }

      await push();
      const interval = setInterval(() => {
        void push().catch(() => {
          controller.enqueue(encoder.encode("event: error\ndata: {}\n\n"));
        });
      }, 2000);

      request.signal.addEventListener("abort", () => {
        clearInterval(interval);
        controller.close();
      });
    },
  });

  return new Response(stream, {
    headers: {
      "cache-control": "no-store",
      "content-type": "text/event-stream; charset=utf-8",
      connection: "keep-alive",
    },
  });
}
