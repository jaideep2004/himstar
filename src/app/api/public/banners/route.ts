import { listCmsBanners } from "@/domains/cms/repositories/cms-repository";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    const banners = await listCmsBanners();
    return jsonOk({ banners: banners.filter((b) => b.active) });
  } catch (error) {
    return jsonError(error);
  }
}
