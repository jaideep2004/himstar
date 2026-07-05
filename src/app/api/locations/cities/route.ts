import { env } from "@/lib/env";
import { assertDomain } from "@/lib/errors";
import { jsonError, jsonOk } from "@/lib/http";

const cscBaseUrl = "https://api.countrystatecity.in/v1";

export async function GET(request: Request) {
  try {
    assertDomain(env.COUNTRYSTATECITY_API_KEY, "Country State City API key missing.", 500);
    const search = new URL(request.url).searchParams;
    const countryCode = search.get("countryCode");
    const stateCode = search.get("stateCode");
    assertDomain(countryCode && stateCode, "countryCode and stateCode are required.", 400);

    const response = await fetch(`${cscBaseUrl}/countries/${countryCode}/states/${stateCode}/cities`, {
      headers: { "X-CSCAPI-KEY": env.COUNTRYSTATECITY_API_KEY },
      next: { revalidate: 60 * 60 * 24 },
    });
    assertDomain(response.ok, "Unable to load cities.", response.status);
    return jsonOk({ cities: await response.json() });
  } catch (error) {
    return jsonError(error);
  }
}
