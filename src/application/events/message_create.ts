import { ChannelType, Events } from "discord.js";

import type { Event } from "../types.js";
import { generateResponse } from "../../bot/configuration/conversation.js";
import { logging } from "../../utilities/logging.js";

const pending = new Map<string, Promise<void>>();

function splitReply(reply: string): string[] {
  const parts: string[] = [];
  let remaining = reply;
  while (remaining.length > 2000) {
    const chunk = remaining.slice(0, 2000);
    const space = Math.max(chunk.lastIndexOf("\n"), chunk.lastIndexOf(" "));
    const end = space > 0 ? space : chunk.toWellFormed() === chunk ? 2000 : 1999;
    parts.push(remaining.slice(0, end).trimEnd());
    remaining = remaining.slice(end).trimStart();
  }
  if (remaining) parts.push(remaining);
  return parts;
}

export default {
  name: Events.MessageCreate,
  register(client) {
    client.on(Events.MessageCreate, async (message) => {
      const { author, channel, content } = message;
      if (author.bot || channel.type !== ChannelType.DM || !content.trim()) return;

      const previous = pending.get(author.id) ?? Promise.resolve();
      const task = previous.then(async () => {
        await channel.sendTyping().catch((err) => {
          logging.warn({ err }, "Failed to show the typing indicator.");
        });

        try {
          const reply = await generateResponse(author.id, content);
          for (const part of splitReply(reply)) {
            await channel.send(part);
          }
        } catch (err) {
          logging.error({ err, userId: author.id }, "Failed to answer a direct message.");
          await channel.send("I couldn't respond just now. Please try again.");
        }
      }).catch((err) => {
        logging.error({ err, userId: author.id }, "Failed to send a direct message.");
      });

      pending.set(author.id, task);
      await task;
      if (pending.get(author.id) === task) pending.delete(author.id);
    });
  }
} satisfies Event;
