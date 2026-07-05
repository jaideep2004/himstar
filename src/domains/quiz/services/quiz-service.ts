import { assertDomain } from "@/lib/errors";
import { writeAuditLog } from "@/lib/audit";
import {
  findActiveQuizAttempt,
  findQuizAttemptById,
  findQuizRoomById,
  insertQuizAttempt,
  insertQuizQuestion,
  insertQuizResult,
  insertQuizRoom,
  listQuizQuestions,
  listQuizResults,
  submitQuizAttemptRecord,
} from "../repositories/quiz-repository";
import type { QuizAttemptAnswer, QuizQuestion } from "../types";

export function assertQuizQuestion(question: Pick<QuizQuestion, "options" | "correctOptionId">) {
  const optionIds = new Set(question.options.map((option) => option.id));
  assertDomain(optionIds.size === question.options.length, "Quiz options must be unique.");
  assertDomain(optionIds.has(question.correctOptionId), "Correct answer must match an option.");
}

export function scoreQuizAnswers(input: {
  questions: Array<Pick<QuizQuestion, "_id" | "correctOptionId" | "points">>;
  answers: Array<{ questionId: string; selectedOptionId: string }>;
  answeredAt?: Date;
}) {
  const questionsById = new Map(
    input.questions.map((question) => [question._id?.toString() ?? "", question]),
  );
  const seen = new Set<string>();
  const answeredAt = input.answeredAt ?? new Date();
  let score = 0;

  const answers: QuizAttemptAnswer[] = input.answers.map((answer) => {
    assertDomain(!seen.has(answer.questionId), "Duplicate quiz answer.");
    seen.add(answer.questionId);

    const question = questionsById.get(answer.questionId);
    assertDomain(question, "Quiz question not found.", 404);
    const isCorrect = question.correctOptionId === answer.selectedOptionId;
    const pointsAwarded = isCorrect ? question.points : 0;
    score += pointsAwarded;

    return {
      questionId: answer.questionId,
      selectedOptionId: answer.selectedOptionId,
      isCorrect,
      pointsAwarded,
      answeredAt,
    };
  });

  return { answers, score };
}

export async function createQuizQuestion(input: Omit<QuizQuestion, "_id" | "createdAt" | "updatedAt">) {
  assertQuizQuestion(input);
  const now = new Date();
  return insertQuizQuestion({ ...input, createdAt: now, updatedAt: now });
}

export async function createQuizRoom(input: {
  contestId: string;
  roundId?: string;
  code: string;
  startsAt?: Date;
}) {
  const now = new Date();
  return insertQuizRoom({
    ...input,
    code: input.code.toUpperCase(),
    status: "waiting",
    participantIds: [],
    createdAt: now,
    updatedAt: now,
  });
}

export async function startQuizAttempt(input: {
  contestId: string;
  roundId?: string;
  roomId?: string;
  participantId: string;
}) {
  const [questions, room, activeAttempt] = await Promise.all([
    listQuizQuestions({ contestId: input.contestId, roundId: input.roundId }),
    input.roomId ? findQuizRoomById(input.roomId) : Promise.resolve(null),
    findActiveQuizAttempt(input),
  ]);
  assertDomain(questions.length > 0, "Quiz has no questions.");
  assertDomain(!input.roomId || room, "Quiz room not found.", 404);
  assertDomain(!activeAttempt, "Quiz attempt already in progress.", 409);

  return insertQuizAttempt({
    contestId: input.contestId,
    roundId: input.roundId,
    roomId: input.roomId,
    participantId: input.participantId,
    status: "in_progress",
    answers: [],
    score: 0,
    startedAt: new Date(),
  });
}

export async function submitQuizAttempt(input: {
  attemptId: string;
  participantId: string;
  answers: Array<{ questionId: string; selectedOptionId: string }>;
}) {
  const attempt = await findQuizAttemptById(input.attemptId);
  assertDomain(attempt, "Quiz attempt not found.", 404);
  assertDomain(attempt.participantId === input.participantId, "Quiz attempt owner mismatch.", 403);
  assertDomain(attempt.status === "in_progress", "Quiz attempt is already closed.", 409);

  const questions = await listQuizQuestions({
    contestId: attempt.contestId,
    roundId: attempt.roundId,
  });
  const scored = scoreQuizAnswers({ questions, answers: input.answers });
  const submittedAt = new Date();
  const updatedAttempt = await submitQuizAttemptRecord({
    id: input.attemptId,
    patch: {
      answers: scored.answers,
      score: scored.score,
      status: "submitted",
      submittedAt,
    },
  });
  assertDomain(updatedAttempt, "Quiz attempt is already closed.", 409);

  await insertQuizResult({
    contestId: attempt.contestId,
    roundId: attempt.roundId,
    roomId: attempt.roomId,
    participantId: input.participantId,
    attemptId: input.attemptId,
    score: scored.score,
    submittedAt,
  });
  await writeAuditLog({
    actorId: input.participantId,
    action: "quiz.submit",
    entityType: "quiz_attempt",
    entityId: input.attemptId,
    after: { score: scored.score },
  });

  return updatedAttempt;
}

export async function getQuizLeaderboard(input?: { contestId?: string; roomId?: string }) {
  const results = await listQuizResults(input);
  return results.map((result, index) => ({
    ...result,
    rank: index + 1,
  }));
}
