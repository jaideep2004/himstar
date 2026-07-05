import { env } from "@/lib/env";
import { assertDomain } from "@/lib/errors";
import { jsonError, jsonOk } from "@/lib/http";

const cscBaseUrl = "https://api.countrystatecity.in/v1";

async function cscFetch(path: string) {
  assertDomain(env.COUNTRYSTATECITY_API_KEY, "Country State City API key missing.", 500);
  const response = await fetch(`${cscBaseUrl}${path}`, {
    headers: { "X-CSCAPI-KEY": env.COUNTRYSTATECITY_API_KEY },
    next: { revalidate: 60 * 60 * 24 },
  });
  assertDomain(response.ok, "Unable to load location data.", response.status);
  return response.json();
}

export async function GET() {
  try {
    return jsonOk({ countries: await cscFetch("/countries") });
  } catch (error) {
    return jsonError(error);
  }
}
