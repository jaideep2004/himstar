import { findStreakRecord, insertStreakRecord, listRecentStreakRecords } from "../repositories/streak-repository";
import type { UserStreak } from "../types";

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function yesterday(day: string): string {
  const d = new Date(day);
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

export async function recordActivity(userId: string) {
  const date = today();
  const already = await findStreakRecord(userId, date);
  if (already) return { recorded: false, date };
  await insertStreakRecord({ userId, date });
  return { recorded: true, date };
}

export async function getStreak(userId: string): Promise<UserStreak> {
  const records = await listRecentStreakRecords(userId, 365);
  const dates = new Set(records.map((r) => r.date));
  const t = today();

  let currentStreak = 0;
  if (dates.has(t)) {
    currentStreak = 1;
    let check = yesterday(t);
    while (dates.has(check)) {
      currentStreak++;
      check = yesterday(check);
    }
  }

  let longestStreak = 0;
  let temp = 0;
  const allSorted = [...dates].sort();
  for (let i = 0; i < allSorted.length; i++) {
    if (i === 0 || allSorted[i] === yesterday(allSorted[i - 1])) {
      temp++;
    } else {
      temp = 1;
    }
    longestStreak = Math.max(longestStreak, temp);
  }

  return {
    userId,
    currentStreak,
    longestStreak,
    lastActiveDate: records[0]?.date ?? "",
  };
}
