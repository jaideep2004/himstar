import { put } from "@vercel/blob";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

function hasToken(): boolean {
  return !!process.env.BLOB_READ_WRITE_TOKEN;
}

function getBaseUrl(): string {
  return (process.env.APP_URL ?? "http://localhost:3000").replace(/\/+$/, "");
}

export async function uploadBlob(
  file: File,
  folder: string,
): Promise<{ url: string }> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const fileName = `${Date.now()}-${safeName}`;

  if (hasToken()) {
    const pathname = `himstar/${folder}/${fileName}`;
    const { url } = await put(pathname, file, {
      access: "public",
      addRandomSuffix: false,
    });
    return { url };
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "BLOB_READ_WRITE_TOKEN is not set. Video and image uploads require Vercel Blob in production. " +
      "Add BLOB_READ_WRITE_TOKEN to your Vercel environment variables.",
    );
  }

  const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(uploadDir, { recursive: true });
  await writeFile(path.join(uploadDir, fileName), Buffer.from(await file.arrayBuffer()));
  const url = `${getBaseUrl()}/uploads/${folder}/${fileName}`;
  return { url };
}
