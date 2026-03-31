import type { ProviderAdapter, ChatRequest, ChatResponse } from "./types";

const OLLAMA_BASE = "http://localhost:11434";

export interface OllamaModel {
  name: string;
  size: number;
  modified_at: string;
}

export async function listOllamaModels(): Promise<OllamaModel[]> {
  try {
    const res = await fetch(`${OLLAMA_BASE}/api/tags`);
    if (!res.ok) return [];
    const data = await res.json();
    return data.models ?? [];
  } catch {
    return [];
  }
}

export const ollamaAdapter: ProviderAdapter = {
  async chat(request, _apiKey) {
    const res = await fetch(`${OLLAMA_BASE}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: request.model,
        messages: request.messages,
        stream: false,
        options: {
          temperature: request.temperature ?? 0.7,
          num_predict: request.maxTokens ?? 2048,
        },
      }),
    });

    if (!res.ok) throw new Error(`Ollama error: ${res.statusText}`);
    const data = await res.json();

    return {
      content: data.message?.content ?? "",
      inputTokens: data.prompt_eval_count ?? 0,
      outputTokens: data.eval_count ?? 0,
      finishReason: data.done_reason ?? "stop",
    };
  },

  async chatStream(request, _apiKey, onChunk) {
    const res = await fetch(`${OLLAMA_BASE}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: request.model,
        messages: request.messages,
        stream: true,
        options: {
          temperature: request.temperature ?? 0.7,
          num_predict: request.maxTokens ?? 2048,
        },
      }),
    });

    if (!res.ok) throw new Error(`Ollama error: ${res.statusText}`);

    const reader = res.body!.getReader();
    const decoder = new TextDecoder();
    let content = "";
    let inputTokens = 0;
    let outputTokens = 0;
    let finishReason = "stop";

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      const lines = decoder.decode(value, { stream: true }).split("\n").filter(Boolean);
      for (const line of lines) {
        const data = JSON.parse(line);
        if (data.message?.content) {
          content += data.message.content;
          onChunk(data.message.content);
        }
        if (data.done) {
          inputTokens = data.prompt_eval_count ?? 0;
          outputTokens = data.eval_count ?? 0;
          finishReason = data.done_reason ?? "stop";
        }
      }
    }

    return { content, inputTokens, outputTokens, finishReason };
  },
};
