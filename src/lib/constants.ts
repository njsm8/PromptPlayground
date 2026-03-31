export enum Provider {
  OpenAI = "openai",
  Anthropic = "anthropic",
  Google = "google",
  Ollama = "ollama",
}

export interface ModelInfo {
  id: string;
  name: string;
  provider: Provider;
  inputPricePer1k: number;
  outputPricePer1k: number;
  maxTokens: number;
}

export const MODEL_CATALOG: ModelInfo[] = [
  // OpenAI
  { id: "gpt-4o", name: "GPT-4o", provider: Provider.OpenAI, inputPricePer1k: 0.0025, outputPricePer1k: 0.01, maxTokens: 16384 },
  { id: "gpt-4o-mini", name: "GPT-4o Mini", provider: Provider.OpenAI, inputPricePer1k: 0.00015, outputPricePer1k: 0.0006, maxTokens: 16384 },
  { id: "gpt-4-turbo", name: "GPT-4 Turbo", provider: Provider.OpenAI, inputPricePer1k: 0.01, outputPricePer1k: 0.03, maxTokens: 4096 },
  { id: "o1-mini", name: "o1-mini", provider: Provider.OpenAI, inputPricePer1k: 0.003, outputPricePer1k: 0.012, maxTokens: 65536 },
  // Anthropic
  { id: "claude-sonnet-4-6", name: "Claude Sonnet 4.6", provider: Provider.Anthropic, inputPricePer1k: 0.003, outputPricePer1k: 0.015, maxTokens: 8192 },
  { id: "claude-haiku-4-5-20251001", name: "Claude Haiku 4.5", provider: Provider.Anthropic, inputPricePer1k: 0.0008, outputPricePer1k: 0.004, maxTokens: 8192 },
  { id: "claude-opus-4-6", name: "Claude Opus 4.6", provider: Provider.Anthropic, inputPricePer1k: 0.015, outputPricePer1k: 0.075, maxTokens: 32768 },
  // Google
  { id: "gemini-2.0-flash", name: "Gemini 2.0 Flash", provider: Provider.Google, inputPricePer1k: 0.0001, outputPricePer1k: 0.0004, maxTokens: 8192 },
  { id: "gemini-2.0-pro", name: "Gemini 2.0 Pro", provider: Provider.Google, inputPricePer1k: 0.00125, outputPricePer1k: 0.005, maxTokens: 8192 },
  { id: "gemini-1.5-pro", name: "Gemini 1.5 Pro", provider: Provider.Google, inputPricePer1k: 0.00125, outputPricePer1k: 0.005, maxTokens: 8192 },
];

export const PROVIDER_LABELS: Record<Provider, string> = {
  [Provider.OpenAI]: "OpenAI",
  [Provider.Anthropic]: "Anthropic",
  [Provider.Google]: "Google",
  [Provider.Ollama]: "Ollama (Local)",
};

export function getModelsForProvider(provider: Provider): ModelInfo[] {
  return MODEL_CATALOG.filter((m) => m.provider === provider);
}

export function getModelById(id: string): ModelInfo | undefined {
  return MODEL_CATALOG.find((m) => m.id === id);
}
