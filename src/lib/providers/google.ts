import { GoogleGenerativeAI } from "@google/generative-ai";
import type { ProviderAdapter, ChatRequest, ChatResponse } from "./types";

export const googleAdapter: ProviderAdapter = {
  async chat(request, apiKey) {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: request.model });

    const systemMsg = request.messages.find((m) => m.role === "system");
    const history = request.messages
      .filter((m) => m.role !== "system" && m !== request.messages[request.messages.length - 1])
      .map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

    const lastMsg = request.messages[request.messages.length - 1];
    const chat = model.startChat({
      history,
      systemInstruction: systemMsg ? { role: "system", parts: [{ text: systemMsg.content }] } : undefined,
      generationConfig: {
        temperature: request.temperature ?? 0.7,
        maxOutputTokens: request.maxTokens ?? 2048,
      },
    });

    const result = await chat.sendMessage(lastMsg.content);
    const response = result.response;
    const usage = response.usageMetadata;

    return {
      content: response.text(),
      inputTokens: usage?.promptTokenCount ?? 0,
      outputTokens: usage?.candidatesTokenCount ?? 0,
      finishReason: "stop",
    };
  },

  async chatStream(request, apiKey, onChunk) {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: request.model });

    const systemMsg = request.messages.find((m) => m.role === "system");
    const history = request.messages
      .filter((m) => m.role !== "system" && m !== request.messages[request.messages.length - 1])
      .map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

    const lastMsg = request.messages[request.messages.length - 1];
    const chat = model.startChat({
      history,
      systemInstruction: systemMsg ? { role: "system", parts: [{ text: systemMsg.content }] } : undefined,
      generationConfig: {
        temperature: request.temperature ?? 0.7,
        maxOutputTokens: request.maxTokens ?? 2048,
      },
    });

    const result = await chat.sendMessageStream(lastMsg.content);
    let content = "";
    let inputTokens = 0;
    let outputTokens = 0;

    for await (const chunk of result.stream) {
      const text = chunk.text();
      if (text) {
        content += text;
        onChunk(text);
      }
      if (chunk.usageMetadata) {
        inputTokens = chunk.usageMetadata.promptTokenCount ?? 0;
        outputTokens = chunk.usageMetadata.candidatesTokenCount ?? 0;
      }
    }

    return { content, inputTokens, outputTokens, finishReason: "stop" };
  },
};
