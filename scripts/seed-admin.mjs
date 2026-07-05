import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import bcrypt from "bcryptjs";
import { MongoClient } from "mongodb";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return;
  }

  const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) {
      continue;
    }

    const index = trimmed.indexOf("=");
    const key = trimmed.slice(0, index).trim();
    const rawValue = trimmed.slice(index + 1).trim();
    const value = rawValue.replace(/^["']|["']$/g, "");

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`${name} is required.`);
  }
  return value;
}

loadEnvFile(path.resolve(process.cwd(), ".env"));

const mongoUri = required("MONGODB_URI");
const dbName = process.env.MONGODB_DB || "himstar";
const email = process.env.ADMIN_SEED_EMAIL || "admin@himstar.local";
const name = process.env.ADMIN_SEED_NAME || "Himstar Admin";
const phone = process.env.ADMIN_SEED_PHONE || "admin-seed";
const resetPassword = process.env.ADMIN_SEED_RESET_PASSWORD === "true";
const generatedPassword = !process.env.ADMIN_SEED_PASSWORD;
const password =
  process.env.ADMIN_SEED_PASSWORD || crypto.randomBytes(18).toString("base64url");

if (password.length < 12) {
  throw new Error("ADMIN_SEED_PASSWORD must be at least 12 characters.");
}

const client = new MongoClient(mongoUri);

try {
  await client.connect();
  const db = client.db(dbName);
  const users = db.collection("users");

  await users.createIndex({ email: 1 }, { unique: true });
  await users.createIndex({ phone: 1 }, { unique: true });
  await db.collection("contests").createIndex({ slug: 1 }, { unique: true });
  await db
    .collection("votes")
    .createIndex({ contestId: 1, roundId: 1, userId: 1 }, { unique: true });
  await db
    .collection("judge_scores")
    .createIndex(
      { judgeId: 1, contestId: 1, roundId: 1, participantId: 1 },
      { unique: true },
    );

  const existing = await users.findOne({ email });
  const now = new Date();
  const passwordHash = await bcrypt.hash(password, 12);

  if (existing) {
    const update = {
      $set: {
        name,
        role: "admin",
        status: "active",
        kycStatus: "approved",
        emailVerifiedAt: existing.emailVerifiedAt || now,
        deletedAt: null,
        updatedAt: now,
      },
    };

    if (resetPassword) {
      update.$set.passwordHash = passwordHash;
    }

    await users.updateOne({ _id: existing._id }, update);
    console.log(`Admin user exists: ${email}`);
    console.log(resetPassword ? "Password reset: yes" : "Password reset: no");
  } else {
    await users.insertOne({
      name,
      email,
      phone,
      passwordHash,
      role: "admin",
      kycStatus: "approved",
      status: "active",
      emailVerifiedAt: now,
      googleId: null,
      createdAt: now,
      updatedAt: now,
      deletedAt: null,
    });
    console.log(`Admin user created: ${email}`);
  }

  if (generatedPassword || resetPassword) {
    console.log(`Admin password: ${password}`);
  }
} finally {
  await client.close();
}
