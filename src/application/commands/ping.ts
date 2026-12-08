import { EmbedBuilder, SlashCommandBuilder } from "discord.js";

import type { Command } from "../types.js";
import { pingOllama } from "../../bot/client.js";
import { pingDatabase } from "../../database/client.js";
import { logging } from "../../utilities/logging.js";

function formatLatency(latency: number | null): string {
  if (latency === null || !Number.isFinite(latency) || latency < 0) {
    return ":red_circle: Unavailable"
  }

  const indicator =
    latency < 100 ? ":green_circle:" :
    latency < 250 ? ":yellow_circle:" :
    latency < 500 ? ":orange_circle:" :
    "red_circle:";

  return `${indicator} ${latency.toFixed(2)}ms`;
}

function formatUptime(uptime: number): string {
  const seconds = Math.floor(uptime);

  const days = Math.floor(seconds / 86_400);
  const hours = Math.floor(seconds % 86_400 / 3_600);
  const minutes = Math.floor(seconds % 3_600 / 60);
  const remaining = seconds % 60;

  return [
    days > 0 ? `${days}d` : null,
    hours > 0 ? `${hours}h` : null,
    minutes > 0 ? `${minutes}m` : null,
    `${remaining}s`
  ].filter(Boolean).join("");
}

async function measureLatency(service: string, measure: () => Promise<number>): Promise<number | null> {
  try {
    return await measure();
  } catch (error) {
    logging.warn({
      err: error,
      service
    }, "The service latency could not be measured.");

  return null;
  }
}

export default {
  data: new SlashCommandBuilder()
    .setName("ping")
    .setDescription("Check latency."),
  cooldown: 60,
  async execute(interaction) {
    const start = performance.now();
    await interaction.deferReply();

    const restLatency = performance.now() - start;
    const gatewayLatency = interaction.client.ws.ping;

    const [ollamaLatency, databaseLatency] = await Promise.all([
      measureLatency("Ollama", pingOllama),
      measureLatency("MongoDB", pingDatabase)
    ]);

    const operational = [
      gatewayLatency,
      restLatency,
      ollamaLatency,
      databaseLatency
    ].every((latency) =>
      latency !== null &&
      Number.isFinite(latency) &&
      latency >= 0);

    const embed = new EmbedBuilder()
      .setColor(operational ? 0x5865F2 : 0xF0B232)
      .setTitle("/ping")
      .setDescription("Use `/ping` to check the latency of the application.")
      .addFields(
        {
          name: "Discord Gateway",
          value: formatLatency(gatewayLatency),
          inline: true
        },
        {
          name: "Discord REST API",
          value: formatLatency(restLatency),
          inline: true
        },
        {
          name: "\u200B",
          value: "\u200B",
          inline: true
        },
        {
          name: "Ollama",
          value: formatLatency(ollamaLatency),
          inline: true
        },
        {
          name: "MongoDB",
          value: formatLatency(databaseLatency),
          inline: true
        },
        {
          name: "\u200B",
          value: "\u200B",
          inline: true
        },
        {
          name: "Uptime",
          value: formatUptime(process.uptime()),
          inline: false
        }
      )
      .setFooter({
        text: operational ? "All services online." : "One or more services offline.",
        iconURL: interaction.client.user.displayAvatarURL()
      })
      .setTimestamp();

    await interaction.editReply({
      embeds: [embed]
    });
  },
} satisfies Command;
