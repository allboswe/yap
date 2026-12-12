import { REST, Routes } from "discord.js";

import { environment } from "../../configuration/environment.js";
import { logging } from "../../utilities/logging.js";
import { commands, loadCommands } from "../loaders.js";

async function deployCommands(): Promise<void> {
  const global = process.argv.includes("--global");

  if (!global && !environment.DISCORD_GUILD_ID) {
    throw new Error(
      "A Discord guild ID is required for guild command deployment."
    );
  }

  logging.info("Preparing application command deployment...");

  await loadCommands();

  const body = commands.map((command) => command.data.toJSON());

  const rest = new REST({ version: "10" })
    .setToken(environment.DISCORD_TOKEN);

  const route = global
    ? Routes.applicationCommands(
        environment.DISCORD_CLIENT_ID
      )
    : Routes.applicationGuildCommands(
        environment.DISCORD_CLIENT_ID,
        environment.DISCORD_GUILD_ID!
      );

  logging.info({
    scope: global ? "global" : "guild",
    count: body.length,
    commands: commands.map((command) => command.data.name)
  }, "Deploying application commands...");

  await rest.put(route, { body });

  logging.info({
    scope: global ? "global" : "guild",
    count: body.length
  }, "The application commands have been deployed.");
}

deployCommands().catch((error) => {
  logging.error({
    err: error
  }, "The application command deployment has failed.");

  process.exitCode = 1;
});
