export type JudgeScore = {
  _id?: string;
  judgeId: string;
  contestId: string;
  roundId: string;
  participantId: string;
  creativity: number;
  presentation: number;
  confidence: number;
  talent: number;
  totalScore: number;
  feedback?: string;
  createdAt: Date;
};

