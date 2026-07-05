import { z } from "zod";

const emptyToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const envString = z.preprocess(emptyToUndefined, z.string().optional());
const envStringWithDefault = (fallback: string) =>
  z.preprocess(emptyToUndefined, z.string().default(fallback));

const envSchema = z.object({
  MONGODB_URI: envString,
  MONGODB_DB: envStringWithDefault("himstar"),
  JWT_SECRET: envStringWithDefault("dev-secret-change-me"),
  RAZORPAY_KEY_ID: envString,
  RAZORPAY_KEY_SECRET: envString,
  RAZORPAY_WEBHOOK_SECRET: envString,
  AWS_REGION: envString,
  AWS_ACCESS_KEY_ID: envString,
  AWS_SECRET_ACCESS_KEY: envString,
  AWS_S3_BUCKET: envString,
  REDIS_URL: envString,
  APP_URL: envStringWithDefault("http://localhost:3000"),
  GOOGLE_CLIENT_ID: envString,
  GOOGLE_CLIENT_SECRET: envString,
  EMAIL_FROM: envStringWithDefault("no-reply@himstar.in"),
  COUNTRYSTATECITY_API_KEY: envString,
  GMAIL_EMAIL: envString,
  GMAIL_APP_PASS: envString,
  RAZORPAY_ACCOUNT_NUMBER: envString,
  NEXT_PUBLIC_RAZORPAY_KEY_ID: z.preprocess(emptyToUndefined, z.string().optional()),
});

export const env = envSchema.parse(process.env);
