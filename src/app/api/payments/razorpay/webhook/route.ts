import { handleRazorpayWebhook } from "@/domains/payments/services/enrollment-payment-service";
import { jsonError, jsonOk } from "@/lib/http";

export async function POST(request: Request) {
  try {
    const body = await request.text();
    const signature = request.headers.get("x-razorpay-signature") ?? "";
    return jsonOk(await handleRazorpayWebhook({ body, signature }));
  } catch (error) {
    return jsonError(error);
  }
}

