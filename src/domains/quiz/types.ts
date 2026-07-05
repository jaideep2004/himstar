import type { ObjectId } from "mongodb";

export type QuizQuestionType = "text" | "image" | "audio" | "video";

export type QuizQuestion = {
  _id?: ObjectId;
  contestId: string;
  roundId?: string;
  prompt: string;
  type: QuizQuestionType;
  mediaUrl?: string;
  options: Array<{
    id: string;
    label: string;
  }>;
  correctOptionId: string;
  points: number;
  timeLimitSeconds: number;
  createdAt: Date;
  updatedAt: Date;
};

export type QuizRoom = {
  _id?: ObjectId;
  contestId: string;
  roundId?: string;
  code: string;
  status: "waiting" | "live" | "completed" | "cancelled";
  participantIds: string[];
  startsAt?: Date;
  createdAt: Date;
  updatedAt: Date;
};

export type QuizAttemptAnswer = {
  questionId: string;
  selectedOptionId: string;
  isCorrect: boolean;
  pointsAwarded: number;
  answeredAt: Date;
};

export type QuizAttempt = {
  _id?: ObjectId;
  contestId: string;
  roundId?: string;
  roomId?: string;
  participantId: string;
  status: "in_progress" | "submitted" | "expired";
  answers: QuizAttemptAnswer[];
  score: number;
  startedAt: Date;
  submittedAt?: Date;
};

export type QuizResult = {
  _id?: ObjectId;
  contestId: string;
  roundId?: string;
  roomId?: string;
  participantId: string;
  attemptId: string;
  score: number;
  rank?: number;
  submittedAt: Date;
};
