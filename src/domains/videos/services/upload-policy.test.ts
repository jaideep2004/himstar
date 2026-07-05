import { describe, expect, it } from "vitest";
import { validateVideoUpload } from "./upload-policy";
import { isVideoPublic } from "./video-service";

describe("video policy", () => {
  it("allows valid 30-90 second upload", () => {
    expect(() =>
      validateVideoUpload({
        mimeType: "video/mp4",
        sizeBytes: 1024,
        durationSeconds: 60,
      }),
    ).not.toThrow();
  });

  it("blocks long videos", () => {
    expect(() =>
      validateVideoUpload({
        mimeType: "video/mp4",
        sizeBytes: 1024,
        durationSeconds: 100,
      }),
    ).toThrow("Video must be 90 seconds or shorter.");
  });

  it("blocks filename traversal", () => {
    expect(() =>
      validateVideoUpload({
        mimeType: "video/mp4",
        sizeBytes: 1024,
        durationSeconds: 60,
        fileName: "../entry.mp4",
      }),
    ).toThrow("File name cannot contain path separators.");
  });

  it("blocks mismatched file extension", () => {
    expect(() =>
      validateVideoUpload({
        mimeType: "video/mp4",
        sizeBytes: 1024,
        durationSeconds: 60,
        fileName: "entry.webm",
      }),
    ).toThrow("File extension does not match video type.");
  });

  it("shows videos only after approval and contest running", () => {
    expect(isVideoPublic({ status: "approved", contestState: "running" })).toBe(true);
    expect(isVideoPublic({ status: "pending", contestState: "running" })).toBe(false);
  });
});
