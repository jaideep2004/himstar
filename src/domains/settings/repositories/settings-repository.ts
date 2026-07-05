import { getDb } from "@/lib/db";
import type { PlatformSettings } from "../types";

const defaultSettings: PlatformSettings = {
  key: "platform",
  platformName: "Himstar",
  supportEmail: "support@himstar.in",
  registrationEnabled: true,
  votingEnabled: true,
  maintenanceMode: false,
  updatedAt: new Date(0),
};

export async function getPlatformSettings() {
  const db = await getDb();
  return (await db.collection<PlatformSettings>("platform_settings").findOne({ key: "platform" })) ?? defaultSettings;
}

export async function updatePlatformSettings(input: Omit<PlatformSettings, "_id" | "key" | "updatedAt">) {
  const db = await getDb();
  const patch = {
    ...input,
    key: "platform" as const,
    updatedAt: new Date(),
  };
  await db.collection<PlatformSettings>("platform_settings").updateOne({ key: "platform" }, { $set: patch }, { upsert: true });
  return getPlatformSettings();
}
