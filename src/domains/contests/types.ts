import type { ObjectId } from "mongodb";
import type { SoftDeleteFields } from "@/lib/soft-delete";

export type ContestState =
  | "draft"
  | "published"
  | "registration_open"
  | "registration_closed"
  | "running"
  | "completed"
  | "archived"
  | "cancelled";

export type Contest = SoftDeleteFields & {
  _id?: ObjectId;
  title: string;
  slug: string;
  description: string;
  category?: string;
  bannerUrl?: string;
  heroImageUrl?: string;
  entryFee: number;
  prizePool: number;
  ageMin?: number;
  ageMax?: number;
  slotsLimit?: number;
  terms?: string;
  rules?: string[];
  judgeEnabled?: boolean;
  judgeIds?: string[];
  registrationStart: Date;
  registrationEnd: Date;
  contestStart: Date;
  contestEnd: Date;
  state: ContestState;
  defaultVoteWeight: number;
  defaultJudgeWeight: number;
  defaultHimstarVoteWeight: number;
  createdAt: Date;
  createdBy?: string;
  updatedAt: Date;
};

export type ContestCategoryStatus = "active" | "archived";

export type ContestCategory = SoftDeleteFields & {
  _id?: ObjectId;
  name: string;
  slug: string;
  description?: string;
  imageUrl?: string;
  status: ContestCategoryStatus;
  sortOrder: number;
  createdAt: Date;
  createdBy?: string;
  updatedAt: Date;
};

export type ContestRoundState =
  | "draft"
  | "open"
  | "locked"
  | "scoring"
  | "completed";

export type ContestRound = SoftDeleteFields & {
  _id?: ObjectId;
  contestId: string;
  roundNumber: number;
  title: string;
  state: ContestRoundState;
  startAt: Date;
  endAt: Date;
  voteWeight: number;
  judgeWeight: number;
  himstarVoteWeight: number;
  eliminationRule: {
    type: "top_n" | "percentage" | "manual";
    value?: number;
  };
};

export type ParticipantRoundStatus = {
  _id?: ObjectId;
  contestId: string;
  roundId: string;
  participantId: string;
  status: "active" | "qualified" | "eliminated" | "withdrawn";
  rank?: number;
  reason?: string;
  updatedAt: Date;
};
