import { Provider } from "../constants";
import type { ProviderAdapter } from "./types";
import { openaiAdapter } from "./openai";
import { anthropicAdapter } from "./anthropic";
import { googleAdapter } from "./google";
import { ollamaAdapter } from "./ollama";

export function getAdapter(provider: Provider): ProviderAdapter {
  switch (provider) {
    case Provider.OpenAI:
      return openaiAdapter;
    case Provider.Anthropic:
      return anthropicAdapter;
    case Provider.Google:
      return googleAdapter;
    case Provider.Ollama:
      return ollamaAdapter;
    default:
      throw new Error(`Unknown provider: ${provider}`);
  }
}

export type { ProviderAdapter, ChatMessage, ChatRequest, ChatResponse } from "./types";
