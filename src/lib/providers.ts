import { S3Client } from "@aws-sdk/client-s3";
import Redis from "ioredis";
import Razorpay from "razorpay";
import { env } from "./env";

let s3: S3Client | null = null;
let razorpay: Razorpay | null = null;
let redis: Redis | null = null;

export function getS3Client() {
  if (!env.AWS_REGION || !env.AWS_ACCESS_KEY_ID || !env.AWS_SECRET_ACCESS_KEY) {
    throw new Error("AWS S3 credentials are required.");
  }

  if (!s3) {
    s3 = new S3Client({
      region: env.AWS_REGION,
      credentials: {
        accessKeyId: env.AWS_ACCESS_KEY_ID,
        secretAccessKey: env.AWS_SECRET_ACCESS_KEY,
      },
    });
  }

  return s3;
}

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

