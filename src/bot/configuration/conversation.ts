import type { Message } from "ollama";

import { environment } from "../../configuration/environment.js";
import { ollama } from "../client.js";
import { buildSystemPrompt } from "./system.js";

const histories = new Map<string, Message[]>();
const historyLimit = 20;

export async function generateResponse(userId: string, content: string): Promise<string> {
  const history = histories.get(userId) ?? [];
  const input = { role: "user", content };
  const response = await ollama.chat({
    model: environment.OLLAMA_MODEL,
    messages: [
      { role: "system", content: buildSystemPrompt(environment.OLLAMA_MODEL) },
      ...history,
      input
    ]
  });

  const reply = response.message.content.trim();
  if (!reply) throw new Error("Ollama returned an empty response.");

  histories.set(userId, [
    ...history,
    input,
    { role: "assistant", content: reply }
  ].slice(-historyLimit));

  return reply;
}
