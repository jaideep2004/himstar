import { getDb } from "@/lib/db";
import type { NotificationTemplate } from "../types";

export async function upsertNotificationTemplate(template: NotificationTemplate) {
  const db = await getDb();
  await db
    .collection<NotificationTemplate>("notification_templates")
    .updateOne(
      { key: template.key, channel: template.channel },
      { $set: template },
      { upsert: true },
    );
}

export async function listNotificationTemplates() {
  const db = await getDb();
  return db.collection<NotificationTemplate>("notification_templates").find({}).toArray();
}

