export type SoftDeleteFields = {
  deletedAt?: Date | null;
  deletedBy?: string | null;
  deleteReason?: string | null;
};

export const notDeletedFilter = { deletedAt: { $in: [null, undefined] } };

