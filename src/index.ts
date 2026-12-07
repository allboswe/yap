import { connect, disconnect } from "./application/client.js";
import { initializeOllama } from "./bot/client.js";
import { environment } from "./configuration/environment.js";
import { connectDatabase, disconnectDatabase } from "./database/client.js";
import { logging } from "./utilities/logging.js";

let exiting = false;

async function main(): Promise<void> {
  logging.info("Initializing the application...");
  logging.info({
    model: environment.OLLAMA_MODEL,
    platform: process.platform,
    nodeEnvironment: environment.NODE_ENV,
    nodeVersion: process.version,
    architecture: process.arch,
  }, "The runtime configuration has been loaded.");

  await connectDatabase();
  await initializeOllama();

  await connect();
  logging.info("The application has been initialized.");
}

async function shutdown(signal: string): Promise<void> {
  if (exiting) {
    return;
  }

  exiting = true;
  logging.info({ signal }, "Exiting the application...");

  try {
    await disconnect();
    await disconnectDatabase();
    logging.info("The application will exit now.");
  } catch (error) {
    logging.error({ err: error }, "An error occurred while exiting application.");
    process.exitCode = 1;
  }
}

process.once("SIGINT", () => {
  void shutdown("SIGINT");
});
process.once("SIGTERM", () => {
  void shutdown("SIGTERM");
});

main().catch(async (error: unknown) => {
  logging.fatal({ err: error }, "The application failed to initialize.");
  process.exitCode = 1;

  await shutdown("STARTUP_FAILURE");
});
