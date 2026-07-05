import crypto from "crypto";
import { ObjectId } from "mongodb";
import { assertDomain } from "@/lib/errors";
import { appendWalletLedgerEntry } from "@/domains/wallet/services/ledger-service";
import {
  findReferralCode,
  findReferralCodeByUser,
  insertReferralCode,
  insertReferralEvent,
  listReferralEventsByReferrer,
} from "../repositories/referral-repository";
import type { ReferralCode } from "../types";

const REFERRAL_BONUS = 100;

function generateCode(): string {
  return crypto.randomBytes(4).toString("hex").toUpperCase();
}

export async function getOrCreateReferralCode(userId: string) {
  const existing = await findReferralCodeByUser(userId);
  if (existing) return existing;

  let code = generateCode();
  while (await findReferralCode(code)) {
    code = generateCode();
  }

  const doc: ReferralCode = { userId, code, createdAt: new Date() };
  const id = await insertReferralCode(doc);
  return { ...doc, _id: new ObjectId(id) };
}

export async function claimReferral(input: { code: string; referredUserId: string; referredEmail: string }) {
  const referral = await findReferralCode(input.code);
  assertDomain(referral, "Invalid referral code.", 404);
  assertDomain(referral.userId !== input.referredUserId, "Cannot refer yourself.", 400);

  const eventId = await insertReferralEvent({
    referrerId: referral.userId,
    referredUserId: input.referredUserId,
    referredEmail: input.referredEmail,
    status: "pending",
    rewardAmount: REFERRAL_BONUS,
    createdAt: new Date(),
  });

  return { eventId };
}

export async function creditReferralReward(eventId: string) {
  const db = (await import("@/lib/db")).getDb;
  const events = (await db()).collection("referral_events");
  const event = await events.findOne({ _id: new ObjectId(eventId) });
  if (!event || event.status !== "pending") return null;

  await events.updateOne({ _id: new ObjectId(eventId) }, { $set: { status: "credited" } });

  await appendWalletLedgerEntry({
    walletId: event.referrerId,
    userId: event.referrerId,
    type: "PRIZE",
    amount: event.rewardAmount,
    direction: "credit",
    sourceType: "admin_adjustment",
    sourceId: eventId,
    balanceAfter: 0,
    createdBy: "system",
  });

  return { credited: true };
}

export async function getReferralSummary(userId: string) {
  const code = await findReferralCodeByUser(userId);
  const events = await listReferralEventsByReferrer(userId);
  const totalRewards = events.reduce((s, e) => s + (e.status === "credited" ? e.rewardAmount : 0), 0);

  return {
    code: code?.code ?? null,
    totalReferrals: events.length,
    totalRewards,
    events,
  };
}
