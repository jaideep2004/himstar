import { assertDomain } from "@/lib/errors";

const allowedMimeTypes = ["video/mp4", "video/quicktime", "video/webm"];
const allowedExtensionsByMimeType: Record<string, string[]> = {
  "video/mp4": ["mp4"],
  "video/quicktime": ["mov", "qt"],
  "video/webm": ["webm"],
};

export function validateVideoUpload(input: {
  mimeType: string;
  sizeBytes: number;
  durationSeconds: number;
  fileName?: string;
}) {
  assertDomain(allowedMimeTypes.includes(input.mimeType), "Unsupported video type.");
  assertDomain(input.sizeBytes <= 250 * 1024 * 1024, "Video must be 250MB or smaller.");
  assertDomain(input.durationSeconds >= 30, "Video must be at least 30 seconds.");
  assertDomain(input.durationSeconds <= 90, "Video must be 90 seconds or shorter.");

  if (input.fileName) {
    assertDomain(!/[\\/]/.test(input.fileName), "File name cannot contain path separators.");
    assertDomain(!input.fileName.includes(".."), "File name cannot contain traversal segments.");
    const extension = input.fileName.split(".").pop()?.toLowerCase();
    assertDomain(Boolean(extension), "File extension required.");
    assertDomain(
      allowedExtensionsByMimeType[input.mimeType]?.includes(extension ?? ""),
      "File extension does not match video type.",
    );
  }

  return input;
}
