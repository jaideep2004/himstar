import { assertDomain } from "@/lib/errors";
import type { NotificationTemplate } from "../types";

export function renderNotificationTemplate(
  template: NotificationTemplate,
  values: Record<string, string | number>,
) {
  assertDomain(template.enabled, "Notification template disabled.");
  return template.body.replace(/\{\{(\w+)\}\}/g, (_, key: string) => {
    assertDomain(values[key] !== undefined, `Missing template variable: ${key}.`);
    return String(values[key]);
  });
}

