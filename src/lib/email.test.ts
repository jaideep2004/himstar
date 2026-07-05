import { describe, expect, it, vi } from "vitest";

describe("sendEmail", () => {
  it("logs in dev when Gmail credentials are absent", async () => {
    vi.stubEnv("GMAIL_EMAIL", "");
    vi.stubEnv("GMAIL_APP_PASS", "");

    const logSpy = vi.spyOn(console, "info").mockImplementation(() => {});

    const { sendEmail } = await import("./email");

    const result = await sendEmail({
      to: "test@test.com",
      subject: "Test",
      html: "<p>Test</p>",
      text: "Test",
    });

    expect(result).toEqual({ queued: true });
    expect(logSpy).toHaveBeenCalledWith("[dev-email]", expect.objectContaining({ to: "test@test.com" }));

    logSpy.mockRestore();
    vi.unstubAllEnvs();
  });

  it("returns queued without logging when credentials absent in production", async () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("GMAIL_EMAIL", "");
    vi.stubEnv("GMAIL_APP_PASS", "");

    const logSpy = vi.spyOn(console, "info").mockImplementation(() => {});
    const { sendEmail } = await import("./email");

    const result = await sendEmail({
      to: "p@test.com",
      subject: "Prod",
      html: "<p>Prod</p>",
      text: "Prod",
    });

    expect(result).toEqual({ queued: true });
    expect(logSpy).not.toHaveBeenCalled();

    logSpy.mockRestore();
    vi.unstubAllEnvs();
  });
});
