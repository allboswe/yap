import { readdir } from "node:fs/promises";
import { Collection, type Client } from "discord.js";

import type { Command, Event } from "./types.js";

export const commands = new Collection<string, Command>();
const extension = import.meta.url.endsWith(".ts") ? ".ts" : ".js";

async function loadModules<T>(directory: URL): Promise<T[]> {
  const modules: T[] = [];
  const entries = await readdir(directory, {
    withFileTypes: true,
  });

  entries.sort((a, b) => a.name.localeCompare(b.name));

  for (const entry of entries) {
    const url = new URL(encodeURIComponent(entry.name) + (entry.isDirectory() ? "/" : ""), directory);

    if (entry.isDirectory()) {
      modules.push(...await loadModules<T>(url));
      continue;
    }

    if (!entry.isFile() || !entry.name.endsWith(extension) || entry.name.endsWith(".d.ts")) {
      continue;
    }

    const module = await import(url.href);

    if (!module.default) {
      throw new Error(`Module does not have a default export: ${url.pathname}.`);
    }

    modules.push(module.default as T);
  }

  return modules;
}

export async function loadCommands(): Promise<void> {
  const modules = await loadModules<Command>(
    new URL("./commands/", import.meta.url),
  );

  commands.clear();

  for (const command of modules) {
    if (!command.data?.name || typeof command.data.toJSON !== "function" || typeof command.execute !== "function") {
      throw new Error("Invalid command module.");
    }

    if (commands.has(command.data.name)) {
      throw new Error(`Duplicate command: ${command.data.name}.`);
    }

    commands.set(command.data.name, command);
  }
}

export async function loadEvents(
  client: Client,
): Promise<number> {
  const events = await loadModules<Event>(new URL("./events/", import.meta.url));

  for (const event of events) {
    if (typeof event.name !== "string" || typeof event.register !== "function") {
      throw new Error("Invalid event module.");
    }

    event.register(client);
  }

  return events.length;
}
