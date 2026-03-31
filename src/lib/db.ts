import Dexie, { type EntityTable } from "dexie";

export interface PromptRecord {
  id?: number;
  provider: string;
  model: string;
  systemPrompt: string;
  userPrompt: string;
  response: string;
  temperature: number;
  maxTokens: number;
  inputTokens: number;
  outputTokens: number;
  cost: number;
  latencyMs: number;
  createdAt: Date;
}

export interface ComparisonRecord {
  id?: number;
  systemPrompt: string;
  userPrompt: string;
  results: {
    provider: string;
    model: string;
    response: string;
    inputTokens: number;
    outputTokens: number;
    cost: number;
    latencyMs: number;
  }[];
  createdAt: Date;
}

const db = new Dexie("PromptPlaygroundDB") as Dexie & {
  prompts: EntityTable<PromptRecord, "id">;
  comparisons: EntityTable<ComparisonRecord, "id">;
};

db.version(1).stores({
  prompts: "++id, provider, model, createdAt",
  comparisons: "++id, createdAt",
});

export { db };
