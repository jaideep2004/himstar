import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import {
  listCmsBanners,
  upsertCmsBanner,
} from "@/domains/cms/repositories/cms-repository";
import { cmsBannerSchema } from "@/domains/cms/schemas";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    await requirePermission(await getCurrentUser(), "cms.manage");
    return jsonOk({ banners: await listCmsBanners() });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requirePermission(await getCurrentUser(), "cms.manage");
    const banner = cmsBannerSchema.parse(await request.json());
    await upsertCmsBanner({ ...banner, updatedAt: new Date() });
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}

