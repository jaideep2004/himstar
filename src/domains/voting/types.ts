export type Vote = {
  _id?: string;
  contestId: string;
  roundId: string;
  participantId: string;
  userId: string;
  ipAddress?: string;
  deviceHash?: string;
  createdAt: Date;
};

