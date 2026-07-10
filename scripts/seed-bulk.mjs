import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import bcrypt from "bcryptjs";
import { MongoClient } from "mongodb";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) continue;
    const index = trimmed.indexOf("=");
    const key = trimmed.slice(0, index).trim();
    const rawValue = trimmed.slice(index + 1).trim();
    const value = rawValue.replace(/^["']|["']$/g, "");
    if (!process.env[key]) process.env[key] = value;
  }
}

function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is required.`);
  return value;
}

loadEnvFile(path.resolve(process.cwd(), ".env"));

const mongoUri = required("MONGODB_URI");
const dbName = process.env.MONGODB_DB || "himstar";

const client = new MongoClient(mongoUri);

async function seed() {
  await client.connect();
  const db = client.db(dbName);

  const usersCol = db.collection("users");
  const contestsCol = db.collection("contests");
  const roundsCol = db.collection("contest_rounds");
  const videosCol = db.collection("videos");
  const votesCol = db.collection("votes");
  const enrollmentsCol = db.collection("enrollments");
  const kycCol = db.collection("kyc_requests");

  // clean existing test data (skip admin user)
  console.log("Cleaning existing test data...");
  await videosCol.deleteMany({});
  await votesCol.deleteMany({});
  await enrollmentsCol.deleteMany({});
  await kycCol.deleteMany({});

  const now = new Date();
  const passwordHash = await bcrypt.hash("password123", 10);

  // --- create users ---
  console.log("Creating users...");
  const adminUser = await usersCol.findOne({ role: "admin" });
  const adminId = adminUser?._id?.toString();

  const viewerIds = [];
  const participantIds = [];
  const judgeIds = [];

  for (let i = 1; i <= 10; i++) {
    const user = {
      name: `Viewer ${i}`,
      email: `viewer${i}@test.local`,
      phone: `999999${String(i).padStart(4, "0")}`,
      passwordHash,
      role: "viewer",
      kycStatus: i <= 5 ? "approved" : "pending",
      status: "active",
      emailVerifiedAt: now,
      googleId: null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };
    const result = await usersCol.insertOne(user);
    viewerIds.push(result.insertedId.toString());
  }

  for (let i = 1; i <= 8; i++) {
    const user = {
      name: `Participant ${i}`,
      email: `participant${i}@test.local`,
      phone: `888888${String(i).padStart(4, "0")}`,
      passwordHash,
      role: "participant",
      kycStatus: i <= 6 ? "approved" : "pending",
      status: "active",
      emailVerifiedAt: now,
      googleId: null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };
    const result = await usersCol.insertOne(user);
    participantIds.push(result.insertedId.toString());
  }

  for (let i = 1; i <= 3; i++) {
    const user = {
      name: `Judge ${i}`,
      email: `judge${i}@test.local`,
      phone: `777777${String(i).padStart(4, "0")}`,
      passwordHash,
      role: "judge",
      kycStatus: "approved",
      status: "active",
      emailVerifiedAt: now,
      googleId: null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    };
    const result = await usersCol.insertOne(user);
    judgeIds.push(result.insertedId.toString());
  }

  console.log(`  Created: ${viewerIds.length} viewers, ${participantIds.length} participants, ${judgeIds.length} judges`);

  // --- create contest categories ---
  const categoriesCol = db.collection("contest_categories");
  await categoriesCol.deleteMany({});
  const catResult = await categoriesCol.insertMany([
    { name: "Music", description: "Singing & music performances", imageUrl: null, createdAt: now, updatedAt: now, deletedAt: null },
    { name: "Dance", description: "Dance performances", imageUrl: null, createdAt: now, updatedAt: now, deletedAt: null },
    { name: "Art", description: "Visual arts & creative works", imageUrl: null, createdAt: now, updatedAt: now, deletedAt: null },
  ]);
  const catIds = Object.values(catResult.insertedIds).map((id) => id.toString());
  console.log(`  Created ${catIds.length} categories`);

  // --- create contests ---
  console.log("Creating contests...");

  const freeContest = {
    title: "Free Talent Show",
    slug: "free-talent-show",
    description: "A free contest for all participants. Show your talent!",
    shortDescription: "Free contest for everyone",
    categoryId: catIds[0],
    rules: ["Original content only", "Follow guidelines"],
    prizes: JSON.stringify([{ position: 1, description: "Winner certificate" }]),
    state: "running",
    registrationOpensAt: new Date(now.getTime() - 10 * 86400000),
    registrationClosesAt: new Date(now.getTime() + 20 * 86400000),
    isPaid: false,
    entryFee: 0,
    maxParticipants: 50,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };

  const paidContest = {
    title: "Premium Dance Battle",
    slug: "premium-dance-battle",
    description: "Paid contest with cash prizes for top 3 performers.",
    shortDescription: "Paid dance competition with prizes",
    categoryId: catIds[1],
    rules: ["Must be original choreography", "Minimum 2 minutes"],
    prizes: JSON.stringify([{ position: 1, description: "₹10,000" }, { position: 2, description: "₹5,000" }, { position: 3, description: "₹2,000" }]),
    state: "running",
    registrationOpensAt: new Date(now.getTime() - 5 * 86400000),
    registrationClosesAt: new Date(now.getTime() + 25 * 86400000),
    isPaid: true,
    entryFee: 99,
    maxParticipants: 30,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };

  const draftContest = {
    title: "Upcoming Art Contest",
    slug: "upcoming-art-contest",
    description: "Submission-based art contest. Get ready!",
    shortDescription: "Coming soon art contest",
    categoryId: catIds[2],
    rules: ["Submit digital or physical art"],
    prizes: JSON.stringify([{ position: 1, description: "Art supplies bundle" }]),
    state: "draft",
    isPaid: false,
    entryFee: 0,
    maxParticipants: 100,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };

  const contestResult = await contestsCol.insertMany([freeContest, paidContest, draftContest]);
  const contestIds = Object.values(contestResult.insertedIds).map((id) => id.toString());
  const [freeContestId, paidContestId] = contestIds;
  console.log(`  Created ${contestIds.length} contests`);

  // --- create rounds ---
  console.log("Creating rounds...");
  const round1Free = {
    contestId: freeContestId,
    title: "Round 1: Audition",
    description: "Initial audition round",
    roundNumber: 1,
    state: "open",
    scoringType: "public",
    maxScore: 10,
    opensAt: new Date(now.getTime() - 7 * 86400000),
    closesAt: new Date(now.getTime() + 14 * 86400000),
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
  const round2Free = {
    contestId: freeContestId,
    title: "Round 2: Finals",
    description: "Final round for shortlisted participants",
    roundNumber: 2,
    state: "draft",
    scoringType: "public",
    maxScore: 10,
    opensAt: new Date(now.getTime() + 21 * 86400000),
    closesAt: new Date(now.getTime() + 35 * 86400000),
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };
  const round1Paid = {
    contestId: paidContestId,
    title: "Elimination Round",
    description: "First round of dance battle",
    roundNumber: 1,
    state: "open",
    scoringType: "judge",
    maxScore: 100,
    opensAt: new Date(now.getTime() - 3 * 86400000),
    closesAt: new Date(now.getTime() + 10 * 86400000),
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };

  const roundResult = await roundsCol.insertMany([round1Free, round2Free, round1Paid]);
  const roundIds = Object.values(roundResult.insertedIds).map((id) => id.toString());
  const [round1FreeId, round1PaidId] = [roundIds[0], roundIds[2]];
  console.log(`  Created ${roundIds.length} rounds`);

  // --- create enrollments ---
  console.log("Creating enrollments...");
  const activeParticipants = participantIds.slice(0, 6);
  const enrollDocs = [];
  for (const pid of activeParticipants) {
    enrollDocs.push({ contestId: freeContestId, userId: pid, status: "confirmed", enrolledAt: now, updatedAt: now, deletedAt: null });
    enrollDocs.push({ contestId: paidContestId, userId: pid, status: "confirmed", enrolledAt: now, updatedAt: now, deletedAt: null });
  }
  await enrollmentsCol.insertMany(enrollDocs);
  console.log(`  Created ${enrollDocs.length} enrollments`);

  // --- create videos ---
  console.log("Creating videos...");
  const videoEntries = [];
  const statuses = ["approved", "pending", "rejected", "approved", "approved", "pending"];
  for (let i = 0; i < activeParticipants.length; i++) {
    const pid = activeParticipants[i];
    videoEntries.push({
      contestId: freeContestId,
      roundId: round1FreeId,
      participantId: pid,
      videoUrl: "/uploads/videos/seed/demo.mp4",
      thumbnailUrl: null,
      durationSeconds: 45 + i * 5,
      status: statuses[i],
      rejectionReason: statuses[i] === "rejected" ? "Duration too short" : null,
      createdAt: new Date(now.getTime() - i * 3600000),
      updatedAt: now,
      deletedAt: null,
    });
    videoEntries.push({
      contestId: paidContestId,
      roundId: round1PaidId,
      participantId: pid,
      videoUrl: "/uploads/videos/seed/demo.mp4",
      thumbnailUrl: null,
      durationSeconds: 50 + i * 3,
      status: statuses[i],
      createdAt: new Date(now.getTime() - i * 3600000),
      updatedAt: now,
      deletedAt: null,
    });
  }
  const videoResult = await videosCol.insertMany(videoEntries);
  console.log(`  Created ${Object.keys(videoResult.insertedIds).length} videos`);

  // --- create votes (viewers vote for approved videos) ---
  console.log("Creating votes...");
  const approvedVideos = videoEntries.filter((v) => v.status === "approved");
  const voteDocs = [];
  for (let vi = 0; vi < viewerIds.length; vi++) {
    const voterId = viewerIds[vi];
    const approvedPool = approvedVideos.filter((v) => v.participantId !== voterId);
    const voted = approvedPool.slice(0, Math.min(3, approvedPool.length));
    for (const v of voted) {
      voteDocs.push({
        contestId: v.contestId,
        roundId: v.roundId,
        userId: voterId,
        participantId: v.participantId,
        createdAt: new Date(now.getTime() - Math.floor(Math.random() * 5 * 86400000)),
      });
    }
  }
  if (voteDocs.length > 0) {
    await votesCol.insertMany(voteDocs);
  }
  console.log(`  Created ${voteDocs.length} votes`);

  // --- create KYC requests ---
  console.log("Creating KYC requests...");
  const kycDocs = [];
  for (let i = 0; i < viewerIds.length; i++) {
    kycDocs.push({
      userId: viewerIds[i],
      aadhaarFrontUrl: "/uploads/kyc/dummy-front.jpg",
      aadhaarBackUrl: "/uploads/kyc/dummy-back.jpg",
      status: i < 3 ? "approved" : i < 5 ? "pending" : "rejected",
      reviewedBy: i < 3 || i >= 5 ? adminId : null,
      reviewedAt: i < 3 || i >= 5 ? now : null,
      remarks: i >= 5 ? "Document not clear" : null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    });
  }
  await kycCol.insertMany(kycDocs);
  console.log(`  Created ${kycDocs.length} KYC requests`);

  // --- summary ---
  console.log("\n=== SEED COMPLETE ===");
  console.log(`Users: ${viewerIds.length + participantIds.length + judgeIds.length + (adminId ? 1 : 0)}`);
  console.log(`Contests: ${contestIds.length}`);
  console.log(`Rounds: ${roundIds.length}`);
  console.log(`Enrollments: ${enrollDocs.length}`);
  console.log(`Videos: ${videoEntries.length}`);
  console.log(`Votes: ${voteDocs.length}`);
  console.log(`KYC requests: ${kycDocs.length}`);
  console.log(`\nLogin credentials for all: password123`);
  console.log(`Roles available: admin (existing), viewer1-10, participant1-8, judge1-3`);

  await client.close();
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
