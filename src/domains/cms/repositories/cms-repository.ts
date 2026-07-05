import { getDb } from "@/lib/db";
import { notDeletedFilter } from "@/lib/soft-delete";
import type { CmsBanner, CmsPage } from "../types";

export async function upsertCmsPage(page: Omit<CmsPage, "_id">) {
  const db = await getDb();
  await db
    .collection<CmsPage>("cms_pages")
    .updateOne({ slug: page.slug }, { $set: page }, { upsert: true });
}

export async function listCmsPages() {
  const db = await getDb();
  return db.collection<CmsPage>("cms_pages").find({ ...notDeletedFilter }).toArray();
}

export async function upsertCmsBanner(banner: Omit<CmsBanner, "_id">) {
  const db = await getDb();
  await db
    .collection<CmsBanner>("cms_banners")
    .updateOne({ title: banner.title }, { $set: banner }, { upsert: true });
}

export async function listCmsBanners() {
  const db = await getDb();
  return db.collection<CmsBanner>("cms_banners").find({ ...notDeletedFilter }).toArray();
}

