import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import type { QuizAttempt, QuizQuestion, QuizResult, QuizRoom } from "../types";

export async function listQuizQuestions(input?: { contestId?: string; roundId?: string }) {
  const db = await getDb();
  return db
    .collection<QuizQuestion>("quiz_questions")
    .find({
      ...(input?.contestId ? { contestId: input.contestId } : {}),
      ...(input?.roundId ? { roundId: input.roundId } : {}),
    })
    .sort({ createdAt: -1 })
    .limit(200)
    .toArray();
}

export async function insertQuizQuestion(question: Omit<QuizQuestion, "_id">) {
  const db = await getDb();
  const result = await db.collection<QuizQuestion>("quiz_questions").insertOne(question);
  return result.insertedId.toString();
}

export async function insertQuizRoom(room: Omit<QuizRoom, "_id">) {
  const db = await getDb();
  const result = await db.collection<QuizRoom>("quiz_rooms").insertOne(room);
  return result.insertedId.toString();
}

export async function findQuizRoomById(id: string) {
  const db = await getDb();
  return db.collection<QuizRoom>("quiz_rooms").findOne({ _id: new ObjectId(id) });
}

export async function insertQuizAttempt(attempt: Omit<QuizAttempt, "_id">) {
  const db = await getDb();
  const result = await db.collection<QuizAttempt>("quiz_attempts").insertOne(attempt);
  return result.insertedId.toString();
}

export async function findQuizAttemptById(id: string) {
  const db = await getDb();
  return db.collection<QuizAttempt>("quiz_attempts").findOne({ _id: new ObjectId(id) });
}

export async function findActiveQuizAttempt(input: {
  contestId: string;
  participantId: string;
  roundId?: string;
  roomId?: string;
}) {
  const db = await getDb();
  return db.collection<QuizAttempt>("quiz_attempts").findOne({
    contestId: input.contestId,
    participantId: input.participantId,
    ...(input.roundId ? { roundId: input.roundId } : {}),
    ...(input.roomId ? { roomId: input.roomId } : {}),
    status: "in_progress",
  });
}

export async function submitQuizAttemptRecord(input: {
  id: string;
  patch: Pick<QuizAttempt, "answers" | "score" | "status" | "submittedAt">;
}) {
  const db = await getDb();
  return db.collection<QuizAttempt>("quiz_attempts").findOneAndUpdate(
    { _id: new ObjectId(input.id), status: "in_progress" },
    { $set: input.patch },
    { returnDocument: "after" },
  );
}

export async function insertQuizResult(result: Omit<QuizResult, "_id">) {
  const db = await getDb();
  const insert = await db.collection<QuizResult>("quiz_results").insertOne(result);
  return insert.insertedId.toString();
}

export async function listQuizResults(input?: { contestId?: string; roomId?: string }) {
  const db = await getDb();
  return db
    .collection<QuizResult>("quiz_results")
    .find({
      ...(input?.contestId ? { contestId: input.contestId } : {}),
      ...(input?.roomId ? { roomId: input.roomId } : {}),
    })
    .sort({ score: -1, submittedAt: 1 })
    .limit(100)
    .toArray();
}
