import type { ObjectId } from "mongodb";

export type StreakRecord = {
  _id?: ObjectId;
  userId: string;
  date: string;
};

export type UserStreak = {
  userId: string;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
};
