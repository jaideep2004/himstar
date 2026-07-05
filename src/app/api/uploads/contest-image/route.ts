import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { assertDomain } from "@/lib/errors";
import { jsonError, jsonOk } from "@/lib/http";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp"]);
const maxSizeBytes = 6 * 1024 * 1024;

export async function POST(request: Request) {
  try {
    const user = await requirePermission(await getCurrentUser(), "contests.manage");
    const form = await request.formData();
    const file = form.get("file");

    assertDomain(file instanceof File, "File is required.", 400);
    assertDomain(allowedTypes.has(file.type), "Upload JPG, PNG, or WEBP only.", 400);
    assertDomain(file.size <= maxSizeBytes, "File must be 6 MB or smaller.", 400);

    const uploadDir = path.join(process.cwd(), "public", "uploads", "contests", user.id);
    await mkdir(uploadDir, { recursive: true });

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
    const fileName = `${Date.now()}-${safeName}`;
    await writeFile(path.join(uploadDir, fileName), Buffer.from(await file.arrayBuffer()));

    const url = `/uploads/contests/${user.id}/${fileName}`;
    return jsonOk({ url }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
