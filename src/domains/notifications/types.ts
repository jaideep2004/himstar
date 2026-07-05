export type NotificationChannel = "email" | "sms" | "push" | "in_app";

export type NotificationTemplate = {
  _id?: string;
  key:
    | "kyc.approved"
    | "kyc.rejected"
    | "contest.started"
    | "video.approved"
    | "winner.declared"
    | "withdrawal.approved";
  channel: NotificationChannel;
  subject?: string;
  body: string;
  variables: string[];
  enabled: boolean;
  updatedAt: Date;
};

