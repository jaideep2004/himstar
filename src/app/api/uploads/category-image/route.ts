import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { assertDomain } from "@/lib/errors";
import { jsonError, jsonOk } from "@/lib/http";
import { uploadBlob } from "@/lib/blob-storage";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxSizeBytes = 6 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    await requirePermission(await getCurrentUser(), "contests.manage");
    const form = await request.formData();
    const file = form.get("file");

    assertDomain(file instanceof File, "File is required.", 400);
    assertDomain(allowedTypes.has(file.type), "Upload JPG, PNG, or WEBP only.", 400);
    assertDomain(file.size <= maxSizeBytes, "File must be 6 MB or smaller.", 400);

    let { url } = await uploadBlob(file, "categories");
    if (!url.startsWith("http")) url = new URL(url, request.url).toString();
    return jsonOk({ url }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
