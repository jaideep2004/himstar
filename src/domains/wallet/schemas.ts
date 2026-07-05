import { z } from "zod";

export const createWithdrawalSchema = z.object({
  walletId: z.string().min(1),
  amount: z.number().min(1),
  method: z.enum(["bank", "upi"]),
  destination: z.string().min(3),
});

export const reviewWithdrawalSchema = z.object({
  status: z.enum(["approved", "rejected"]),
  remarks: z.string().max(500).optional(),
});

