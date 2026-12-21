import { Events, MessageFlags } from "discord.js";

import type { Event } from "../types.js";
import { commands } from "../loaders.js";
import { checkCooldown } from "../cooldowns.js";
import { logging } from "../../utilities/logging.js";

export default {
  name: Events.InteractionCreate,

  register(client) {
    client.on(Events.InteractionCreate, async (interaction) => {
      if (!interaction.isChatInputCommand()) {
        return;
      }

      const command = commands.get(interaction.commandName);

      try {
        if (!command) {
          logging.warn({
            command: interaction.commandName
          }, "An unknown application command was requested.");

          await interaction.reply({
            content: "That command is unavailable.",
            flags: MessageFlags.Ephemeral
          });

          return;
        }

        const expiration = checkCooldown(
          interaction.commandName,
          interaction.user.id,
          command.cooldown ?? 0
        );

        if (expiration !== null) {
          const remaining = Math.max(
            1,
            Math.ceil((expiration - Date.now()) / 1_000)
          );

          await interaction.reply({
            content:
              `You're going too fast! Try again in **${remaining} ` +
              `second${remaining === 1 ? "" : "s"}**.`,
            flags: MessageFlags.Ephemeral
          });

          return;
        }

        logging.debug({
          command: interaction.commandName,
          userId: interaction.user.id,
          guildId: interaction.guildId
        }, "Executing an application command...");

        await command.execute(interaction);
      } catch (error) {
        logging.error({
          err: error,
          command: interaction.commandName,
          userId: interaction.user.id,
          guildId: interaction.guildId
        }, "An application command failed to execute.");

        const content =
          "Something went wrong while executing this command.";

        try {
          if (interaction.replied) {
            await interaction.followUp({
              content,
              flags: MessageFlags.Ephemeral
            });
          } else if (interaction.deferred) {
            await interaction.editReply({ content });
          } else {
            await interaction.reply({
              content,
              flags: MessageFlags.Ephemeral
            });
          }
        } catch (replyError) {
          logging.error({
            err: replyError,
            command: interaction.commandName
          }, "Failed to respond to the interaction.");
        }
      }
    });
  }
} satisfies Event;
