import { MongoClient, type Db } from "mongodb";
import { env } from "./env";

let client: MongoClient | null = null;

export async function getMongoClient() {
  if (!env.MONGODB_URI) {
    throw new Error("MONGODB_URI is required for database operations.");
  }

  if (client) {
    try {
      await client.db(env.MONGODB_DB).command({ ping: 1 });
      return client;
    } catch {
      client = null;
    }
  }

  if (!client) {
    client = new MongoClient(env.MONGODB_URI, {
      connectTimeoutMS: 10000,
      serverSelectionTimeoutMS: 10000,
    });
    await client.connect();
  }

  return client;
}

export async function getDb(): Promise<Db> {
  const mongo = await getMongoClient();
  return mongo.db(env.MONGODB_DB);
}
