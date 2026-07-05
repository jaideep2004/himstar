export type PlatformSettings = {
  _id?: string;
  key: "platform";
  platformName: string;
  supportEmail: string;
  registrationEnabled: boolean;
  votingEnabled: boolean;
  maintenanceMode: boolean;
  updatedAt: Date;
  updatedBy?: string;
};
