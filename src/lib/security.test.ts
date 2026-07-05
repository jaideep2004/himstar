import { describe, expect, it, beforeEach } from "vitest";
import {
  assertSameOriginRequest,
  checkRateLimit,
  clearRateLimitBuckets,
  getClientIp,
} from "./security";

describe("security guards", () => {
  beforeEach(() => {
    clearRateLimitBuckets();
  });

  it("rate limits by bucket within a window", () => {
    expect(
      checkRateLimit({ key: "ip:/api/test", limit: 2, windowMs: 1000, now: 1 })
        .allowed,
    ).toBe(true);
    expect(
      checkRateLimit({ key: "ip:/api/test", limit: 2, windowMs: 1000, now: 2 })
        .allowed,
    ).toBe(true);
    expect(
      checkRateLimit({ key: "ip:/api/test", limit: 2, windowMs: 1000, now: 3 })
        .allowed,
    ).toBe(false);
  });

  it("allows same-origin unsafe requests", () => {
    const request = new Request("https://himstar.in/api/kyc", {
      method: "POST",
      headers: { origin: "https://himstar.in" },
    });

    expect(() => assertSameOriginRequest(request)).not.toThrow();
  });

  it("blocks cross-origin unsafe requests", () => {
    const request = new Request("https://himstar.in/api/kyc", {
      method: "POST",
      headers: { origin: "https://evil.test" },
    });

    expect(() => assertSameOriginRequest(request)).toThrow("Cross-site request blocked.");
  });

  it("reads client IP from forwarded headers", () => {
    const headers = new Headers({ "x-forwarded-for": "10.0.0.1, 10.0.0.2" });
    expect(getClientIp(headers)).toBe("10.0.0.1");
  });
});
