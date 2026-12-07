import { Ollama } from "ollama";

import { environment } from "../configuration/environment.js";
import { logging } from "../utilities/logging.js";

export const ollama = new Ollama({
   host: environment.OLLAMA_HOST
});

export async function initializeOllama(): Promise<void> {
  logging.info("Connecting to Ollama...");

  const response = await ollama.list();
  const model = response.models.find(
    (model) => model.name === environment.OLLAMA_MODEL
  );

  if (!model) {
    throw new Error(
      `The configured model "${environment.OLLAMA_MODEL}" is not installed.`
    );
  }

  logging.info({
    size: `${(model.size / 1024 ** 3).toFixed(2)} GiB`,
    model: model.name,
    quantization: model.details.quantization_level,
    parameterSize: model.details.parameter_size
  }, "The Ollama connection has been established.");
}
