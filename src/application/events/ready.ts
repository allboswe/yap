import { Events } from "discord.js";

import type { Event } from "../types.js";
import { logging } from "../../utilities/logging.js";

export default {
  name: Events.ClientReady,
  register(client) {
    client.once(Events.ClientReady, (client) => {
      logging.info({
        user: client.user.tag,
        guilds: client.guilds.cache.size,
        userId: client.user.id,
      }, `${client.user.tag} is ready.`);
    });
  },
} satisfies Event;
