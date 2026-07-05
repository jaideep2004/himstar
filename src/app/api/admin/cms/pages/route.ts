import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { listCmsPages, upsertCmsPage } from "@/domains/cms/repositories/cms-repository";
import { cmsPageSchema } from "@/domains/cms/schemas";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    await requirePermission(await getCurrentUser(), "cms.manage");
    return jsonOk({ pages: await listCmsPages() });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requirePermission(await getCurrentUser(), "cms.manage");
    const page = cmsPageSchema.parse(await request.json());
    await upsertCmsPage({ ...page, updatedAt: new Date() });
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}

