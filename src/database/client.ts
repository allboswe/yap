import { MongoClient, type Db } from "mongodb";

import { environment } from "../configuration/environment.js";
import { logging } from "../utilities/logging.js";

const client = new MongoClient(environment.MONGODB_URI, {
  appName: "yap",
  maxPoolSize: 10,
  minPoolSize: 0,
  connectTimeoutMS: 5000,
  serverSelectionTimeoutMS: 5000
});

let database: Db | undefined;

export async function connectDatabase(): Promise<Db> {
  if (database) {
    return database;
  }

  logging.info("Connecting to the database...");

  try {
    await client.connect();

    const db = client.db("yap");
    await db.command({ ping: 1 });
    
    database = db;
    logging.info({
      database: database.databaseName
    }, "The database connection has been established.");

    return database;
  } catch (error) {
    await client.close();
    throw error;
  }
}

export function getDatabase(): Db {
  if (!database) {
    throw new Error("The database has not been initialized.");
  }

  return database;
}

export async function disconnectDatabase(): Promise<void> {
  await client.close();

  database = undefined;
  logging.info("The database connection has been disconnected.");
}

export async function pingDatabase(): Promise<number> {
  const database = getDatabase();
  const start = performance.now();

  await database.command({ ping: 1 }, { signal: AbortSignal.timeout(5_000) });

  return performance.now() - start;
}
