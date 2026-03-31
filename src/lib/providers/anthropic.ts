import Anthropic from "@anthropic-ai/sdk";
import type { ProviderAdapter, ChatRequest, ChatResponse } from "./types";

export const anthropicAdapter: ProviderAdapter = {
  async chat(request, apiKey) {
    const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
    const systemMsg = request.messages.find((m) => m.role === "system");
    const messages = request.messages
      .filter((m) => m.role !== "system")
      .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));

    const res = await client.messages.create({
      model: request.model,
      max_tokens: request.maxTokens ?? 2048,
      temperature: request.temperature ?? 0.7,
      system: systemMsg?.content || undefined,
      messages,
    });

    const text = res.content
      .filter((b) => b.type === "text")
      .map((b) => b.text)
      .join("");

    return {
      content: text,
      inputTokens: res.usage.input_tokens,
      outputTokens: res.usage.output_tokens,
      finishReason: res.stop_reason ?? "end_turn",
    };
  },

  async chatStream(request, apiKey, onChunk) {
    const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
    const systemMsg = request.messages.find((m) => m.role === "system");
    const messages = request.messages
      .filter((m) => m.role !== "system")
      .map((m) => ({ role: m.role as "user" | "assistant", content: m.content }));

    const stream = client.messages.stream({
      model: request.model,
      max_tokens: request.maxTokens ?? 2048,
      temperature: request.temperature ?? 0.7,
      system: systemMsg?.content || undefined,
      messages,
    });

    let content = "";
    for await (const event of stream) {
      if (
        event.type === "content_block_delta" &&
        event.delta.type === "text_delta"
      ) {
        content += event.delta.text;
        onChunk(event.delta.text);
      }
    }

    const final = await stream.finalMessage();
    return {
      content,
      inputTokens: final.usage.input_tokens,
      outputTokens: final.usage.output_tokens,
      finishReason: final.stop_reason ?? "end_turn",
    };
  },
};
