import type { ChatInputCommandInteraction, Client, ClientEvents, SlashCommandBuilder } from "discord.js";

export interface Command {
  data: Pick<SlashCommandBuilder, "name" | "toJSON">;
  cooldown?: number;
  execute(interaction: ChatInputCommandInteraction): Promise<void>;
}

export interface Event {
  name: keyof ClientEvents;
  register(client: Client): void;
}
