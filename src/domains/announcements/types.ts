import type { ObjectId } from "mongodb";

export type AnnouncementAudience = "all" | "participant" | "viewer" | "judge" | "admin";
export type AnnouncementStatus = "draft" | "published" | "archived";

export type Announcement = {
  _id?: ObjectId;
  title: string;
  body: string;
  audience: AnnouncementAudience;
  status: AnnouncementStatus;
  publishAt?: Date;
  createdAt: Date;
  createdBy?: string;
  updatedAt: Date;
};
