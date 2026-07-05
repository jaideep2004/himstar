import { DomainError, assertDomain } from "./errors";

const unsafeMethods = new Set(["POST", "PUT", "PATCH", "DELETE"]);

type Bucket = {
  count: number;
  resetAt: number;
};

const buckets = new Map<string, Bucket>();

export function isUnsafeMethod(method: string) {
  return unsafeMethods.has(method.toUpperCase());
}

export function checkRateLimit(input: {
  key: string;
  limit: number;
  windowMs: number;
  now?: number;
}) {
  const now = input.now ?? Date.now();
  const bucket = buckets.get(input.key);

  if (!bucket || bucket.resetAt <= now) {
    buckets.set(input.key, {
      count: 1,
      resetAt: now + input.windowMs,
    });
    return {
      allowed: true,
      remaining: input.limit - 1,
      resetAt: now + input.windowMs,
    };
  }

  if (bucket.count >= input.limit) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: bucket.resetAt,
    };
  }

  bucket.count += 1;
  return {
    allowed: true,
    remaining: input.limit - bucket.count,
    resetAt: bucket.resetAt,
  };
}

export function clearRateLimitBuckets() {
  buckets.clear();
}

export function getClientIp(headers: Headers) {
  const forwardedFor = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return (
    forwardedFor ||
    headers.get("x-real-ip") ||
    headers.get("cf-connecting-ip") ||
    "unknown"
  );
}

export function assertSameOriginRequest(request: Request, allowedOrigins: string[] = []) {
  if (!isUnsafeMethod(request.method)) {
    return;
  }

  const origin = request.headers.get("origin");
  if (!origin) {
    return;
  }

  const requestOrigin = new URL(request.url).origin;
  assertDomain(
    origin === requestOrigin || allowedOrigins.includes(origin),
    "Cross-site request blocked.",
    403,
  );
}

export function toSecurityResponse(error: unknown) {
  if (error instanceof DomainError) {
    return Response.json({ error: error.message }, { status: error.status });
  }

  return Response.json({ error: "Request blocked." }, { status: 403 });
}
