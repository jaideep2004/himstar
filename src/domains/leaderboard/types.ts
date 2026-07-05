import type { ObjectId } from "mongodb";

export type LeaderboardRow = {
  participantId: string;
  votes: number;
  voteScore: number;
  judgeScore: number;
  himstarScore: number;
  totalScore: number;
  rank: number;
  previousRank?: number;
};

export type LeaderboardSnapshot = {
  _id?: ObjectId;
  contestId: string;
  roundId: string;
  rows: LeaderboardRow[];
  calculatedAt: Date;
};
