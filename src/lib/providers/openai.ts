import OpenAI from "openai";
import type { ProviderAdapter, ChatRequest, ChatResponse } from "./types";

export const openaiAdapter: ProviderAdapter = {
  async chat(request, apiKey) {
    const client = new OpenAI({ apiKey, dangerouslyAllowBrowser: true });
    const res = await client.chat.completions.create({
      model: request.model,
      messages: request.messages,
      temperature: request.temperature ?? 0.7,
      max_tokens: request.maxTokens ?? 2048,
    });
    const choice = res.choices[0];
    return {
      content: choice.message.content ?? "",
      inputTokens: res.usage?.prompt_tokens ?? 0,
      outputTokens: res.usage?.completion_tokens ?? 0,
      finishReason: choice.finish_reason ?? "stop",
    };
  },

  async chatStream(request, apiKey, onChunk) {
    const client = new OpenAI({ apiKey, dangerouslyAllowBrowser: true });
    const stream = await client.chat.completions.create({
      model: request.model,
      messages: request.messages,
      temperature: request.temperature ?? 0.7,
      max_tokens: request.maxTokens ?? 2048,
      stream: true,
      stream_options: { include_usage: true },
    });

    let content = "";
    let inputTokens = 0;
    let outputTokens = 0;
    let finishReason = "stop";

    for await (const chunk of stream) {
      const delta = chunk.choices[0]?.delta?.content;
      if (delta) {
        content += delta;
        onChunk(delta);
      }
      if (chunk.choices[0]?.finish_reason) {
        finishReason = chunk.choices[0].finish_reason;
      }
      if (chunk.usage) {
        inputTokens = chunk.usage.prompt_tokens;
        outputTokens = chunk.usage.completion_tokens;
      }
    }

    return { content, inputTokens, outputTokens, finishReason };
  },
};
