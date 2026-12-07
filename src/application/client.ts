import { Client, Events, ActivityType, GatewayIntentBits } from "discord.js";

import { environment } from "../configuration/environment.js";
import { logging } from "../utilities/logging.js";

export const client = new Client({
  intents: [
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages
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
  logging.info("Connecting to Discord...");
  await client.login(environment.DISCORD_TOKEN);
}

export async function disconnect(): Promise<void> {
  await client.destroy();
  logging.info("The Discord connection has been disconnected.");
}
