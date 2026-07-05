import { z } from "zod";

export const platformSettingsSchema = z.object({
  platformName: z.string().min(2).max(80),
  supportEmail: z.email(),
  registrationEnabled: z.boolean(),
  votingEnabled: z.boolean(),
  maintenanceMode: z.boolean(),
});
