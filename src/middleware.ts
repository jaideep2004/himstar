import { NextResponse, type NextRequest } from "next/server";
import {
  assertSameOriginRequest,
  checkRateLimit,
  getClientIp,
  toSecurityResponse,
} from "@/lib/security";

const API_LIMIT = 120;
const API_WINDOW_MS = 60_000;

function setSecurityHeaders(response: NextResponse) {
  response.headers.set("x-content-type-options", "nosniff");
  response.headers.set("x-frame-options", "DENY");
  response.headers.set("referrer-policy", "strict-origin-when-cross-origin");
  response.headers.set("permissions-policy", "camera=(), microphone=(), geolocation=()");
  return response;
}

export function middleware(request: NextRequest) {
  try {
    const response = NextResponse.next();

    if (request.nextUrl.pathname.startsWith("/api/")) {
      const ip = getClientIp(request.headers);
      const rate = checkRateLimit({
        key: `${ip}:${request.nextUrl.pathname}`,
        limit: API_LIMIT,
        windowMs: API_WINDOW_MS,
      });

      if (!rate.allowed) {
        return setSecurityHeaders(
          NextResponse.json(
            { error: "Too many requests." },
            {
              status: 429,
              headers: {
                "retry-after": String(Math.ceil((rate.resetAt - Date.now()) / 1000)),
              },
            },
          ),
        );
      }

      assertSameOriginRequest(request, [process.env.APP_URL ?? ""].filter(Boolean));
      response.headers.set("x-ratelimit-limit", String(API_LIMIT));
      response.headers.set("x-ratelimit-remaining", String(rate.remaining));
    }

    return setSecurityHeaders(response);
  } catch (error) {
    return setSecurityHeaders(NextResponse.json(awaitJsonError(error), { status: getStatus(error) }));
  }
}

function awaitJsonError(error: unknown) {
  const response = toSecurityResponse(error);
  return { error: response.status === 403 ? "Cross-site request blocked." : "Request blocked." };
}

function getStatus(error: unknown) {
  return error instanceof Error && error.message === "Cross-site request blocked." ? 403 : 403;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
