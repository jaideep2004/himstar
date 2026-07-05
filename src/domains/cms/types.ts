import type { ObjectId } from "mongodb";
import type { SoftDeleteFields } from "@/lib/soft-delete";

export type CmsPage = SoftDeleteFields & {
  _id?: ObjectId;
  slug: string;
  title: string;
  body: string;
  status: "draft" | "published";
  updatedAt: Date;
};

export type CmsBanner = SoftDeleteFields & {
  _id?: ObjectId;
  title: string;
  imageUrl: string;
  href?: string;
  active: boolean;
  updatedAt: Date;
};

