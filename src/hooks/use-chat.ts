"use client";

import { useState, useRef, useCallback } from "react";
import { Provider } from "@/lib/constants";
import { getApiKey } from "@/lib/storage";
import { estimateCost } from "@/lib/token-counter";
import { db, type PromptRecord } from "@/lib/db";
import type { ChatMessage } from "@/lib/providers/types";

export interface ChatState {
  response: string;
  isLoading: boolean;
  error: string | null;
  inputTokens: number;
  outputTokens: number;
  cost: number;
  latencyMs: number;
}

export function useChat() {
  const [state, setState] = useState<ChatState>({
    response: "",
    isLoading: false,
    error: null,
    inputTokens: 0,
    outputTokens: 0,
    cost: 0,
    latencyMs: 0,
  });
  const abortRef = useRef<AbortController | null>(null);

  const send = useCallback(
    async (
      provider: Provider,
      model: string,
      systemPrompt: string,
      userPrompt: string,
      temperature: number,
      maxTokens: number
    ) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setState({
        response: "",
        isLoading: true,
        error: null,
        inputTokens: 0,
        outputTokens: 0,
        cost: 0,
        latencyMs: 0,
      });

      const messages: ChatMessage[] = [];
      if (systemPrompt.trim()) {
        messages.push({ role: "system", content: systemPrompt.trim() });
      }
      messages.push({ role: "user", content: userPrompt.trim() });

      const apiKey = getApiKey(provider);
      const startTime = performance.now();

      try {
        const res = await fetch("/api/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            provider,
            model,
            messages,
            temperature,
            maxTokens,
            apiKey,
            stream: true,
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || `HTTP ${res.status}`);
        }

        const reader = res.body!.getReader();
        const decoder = new TextDecoder();
        let fullResponse = "";

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;

          const text = decoder.decode(value, { stream: true });
          const lines = text.split("\n").filter((l) => l.startsWith("data: "));

          for (const line of lines) {
            const json = JSON.parse(line.slice(6));
            if (json.type === "chunk") {
              fullResponse += json.text;
              setState((prev) => ({ ...prev, response: fullResponse }));
            } else if (json.type === "done") {
              const latencyMs = Math.round(performance.now() - startTime);
              const cost = estimateCost(model, json.inputTokens, json.outputTokens);
              setState((prev) => ({
                ...prev,
                isLoading: false,
                inputTokens: json.inputTokens,
                outputTokens: json.outputTokens,
                cost,
                latencyMs,
              }));

              const record: PromptRecord = {
                provider,
                model,
                systemPrompt,
                userPrompt,
                response: fullResponse,
                temperature,
                maxTokens,
                inputTokens: json.inputTokens,
                outputTokens: json.outputTokens,
                cost,
                latencyMs,
                createdAt: new Date(),
              };
              db.prompts.add(record).catch(console.error);
            } else if (json.type === "error") {
              throw new Error(json.message);
            }
          }
        }
      } catch (err) {
        if ((err as Error).name === "AbortError") return;
        setState((prev) => ({
          ...prev,
          isLoading: false,
          error: err instanceof Error ? err.message : "Unknown error",
        }));
      }
    },
    []
  );

  const abort = useCallback(() => {
    abortRef.current?.abort();
    setState((prev) => ({ ...prev, isLoading: false }));
  }, []);

  const reset = useCallback(() => {
    setState({
      response: "",
      isLoading: false,
      error: null,
      inputTokens: 0,
      outputTokens: 0,
      cost: 0,
      latencyMs: 0,
    });
  }, []);

  return { ...state, send, abort, reset };
}
