import { env } from "@/lib/env";
import { assertDomain } from "@/lib/errors";
import { jsonError, jsonOk } from "@/lib/http";

const cscBaseUrl = "https://api.countrystatecity.in/v1";

export async function GET(request: Request) {
  try {
    assertDomain(env.COUNTRYSTATECITY_API_KEY, "Country State City API key missing.", 500);
    const countryCode = new URL(request.url).searchParams.get("countryCode");
    assertDomain(countryCode, "countryCode is required.", 400);

    const response = await fetch(`${cscBaseUrl}/countries/${countryCode}/states`, {
      headers: { "X-CSCAPI-KEY": env.COUNTRYSTATECITY_API_KEY },
      next: { revalidate: 60 * 60 * 24 },
    });
    assertDomain(response.ok, "Unable to load states.", response.status);
    return jsonOk({ states: await response.json() });
  } catch (error) {
    return jsonError(error);
  }
}
