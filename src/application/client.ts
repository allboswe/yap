import { Client, GatewayIntentBits, Partials } from "discord.js";

import { loadCommands, loadEvents } from "./loaders.js";
import { environment } from "../configuration/environment.js";
import { logging } from "../utilities/logging.js";

export const client = new Client({
  intents: [
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages
  ],
  partials: [
    Partials.Channel
  ],
  allowedMentions: {
    parse: [],
    repliedUser: false
  },
  presence: {
    status: "online"
  },
});

export async function connect(): Promise<void> {
  logging.info("Loading application commands...");
  await loadCommands();
  logging.info("Loaded application commands.");

  logging.info("Loading application events...");
  await loadEvents(client);
  logging.info("Loaded application events.");

  logging.info("Connecting to Discord...");
  await client.login(environment.DISCORD_TOKEN);
}

export async function disconnect(): Promise<void> {
  await client.destroy();
  logging.info("The Discord connection has been disconnected.");
}
