import pino from "pino";

import { environment } from "../configuration/environment.js";

export const logging = pino({
  name: "yap",
  level: environment.LOG_LEVEL,
  redact: {
    paths: ["token"],
    censor: "********"
  },
  ...(environment.NODE_ENV === "development" ?
    {
      transport: {
        target: "pino-pretty",
        options: {
          ignore: "pid,hostname",
          colorize: true,
          translateTime: "SYS:yyyy-mm-dd HH:MM:ss"
        }
      }
    } : {})
});
