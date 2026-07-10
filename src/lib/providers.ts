import Redis from "ioredis";
import Razorpay from "razorpay";
import { env } from "./env";

let razorpay: Razorpay | null = null;
let redis: Redis | null = null;

export function getRazorpayClient() {
  if (!env.RAZORPAY_KEY_ID || !env.RAZORPAY_KEY_SECRET) {
    throw new Error("Razorpay credentials are required.");
  }

  if (!razorpay) {
    razorpay = new Razorpay({
      key_id: env.RAZORPAY_KEY_ID,
      key_secret: env.RAZORPAY_KEY_SECRET,
    });
  }

  return razorpay;
}

export function getRedisClient() {
  if (!env.REDIS_URL) {
    throw new Error("REDIS_URL is required.");
  }

  if (!redis) {
    redis = new Redis(env.REDIS_URL, { maxRetriesPerRequest: 2 });
  }

  return redis;
}

