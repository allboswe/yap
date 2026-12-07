import { SlashCommandBuilder } from "discord.js";

import type { Command } from "../types.js";

export default {
  data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Check connection latency."),
  async execute(interaction) {
    await interaction.reply({
      content: `My latency is ${interaction.client.ws.ping}ms.`,
    });
  },
} satisfies Command;
