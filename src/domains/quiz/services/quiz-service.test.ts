import { ObjectId } from "mongodb";
import { describe, expect, it } from "vitest";
import { assertQuizQuestion, scoreQuizAnswers } from "./quiz-service";

describe("quiz service", () => {
  it("requires correct option to exist", () => {
    expect(() =>
      assertQuizQuestion({
        options: [
          { id: "a", label: "A" },
          { id: "b", label: "B" },
        ],
        correctOptionId: "c",
      }),
    ).toThrow("Correct answer must match an option.");
  });

  it("scores answers and blocks duplicates", () => {
    const questionId = new ObjectId();
    const scored = scoreQuizAnswers({
      questions: [{ _id: questionId, correctOptionId: "a", points: 5 }],
      answers: [{ questionId: questionId.toString(), selectedOptionId: "a" }],
      answeredAt: new Date("2026-01-01T00:00:00.000Z"),
    });

    expect(scored.score).toBe(5);
    expect(scored.answers[0]?.isCorrect).toBe(true);
    expect(() =>
      scoreQuizAnswers({
        questions: [{ _id: questionId, correctOptionId: "a", points: 5 }],
        answers: [
          { questionId: questionId.toString(), selectedOptionId: "a" },
          { questionId: questionId.toString(), selectedOptionId: "b" },
        ],
      }),
    ).toThrow("Duplicate quiz answer.");
  });
});
