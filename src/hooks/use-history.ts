"use client";

import { useLiveQuery } from "dexie-react-hooks";
import { db, type PromptRecord } from "@/lib/db";

export function useHistory() {
  const prompts = useLiveQuery(
    () => db.prompts.orderBy("createdAt").reverse().toArray(),
    [],
    []
  );

  const deletePrompt = async (id: number) => {
    await db.prompts.delete(id);
  };

  const clearHistory = async () => {
    await db.prompts.clear();
  };

  const searchHistory = async (query: string): Promise<PromptRecord[]> => {
    if (!query.trim()) {
      return db.prompts.orderBy("createdAt").reverse().toArray();
    }
    const lower = query.toLowerCase();
    return db.prompts
      .filter(
        (p) =>
          p.userPrompt.toLowerCase().includes(lower) ||
          p.systemPrompt.toLowerCase().includes(lower) ||
          p.response.toLowerCase().includes(lower) ||
          p.model.toLowerCase().includes(lower)
      )
      .reverse()
      .sortBy("createdAt");
  };

  return { prompts, deletePrompt, clearHistory, searchHistory };
}
