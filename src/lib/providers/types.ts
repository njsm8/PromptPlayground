export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatRequest {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  stream?: boolean;
}

export interface ChatResponse {
  content: string;
  inputTokens: number;
  outputTokens: number;
  finishReason: string;
}

export interface ProviderAdapter {
  chat(request: ChatRequest, apiKey: string): Promise<ChatResponse>;
  chatStream(
    request: ChatRequest,
    apiKey: string,
    onChunk: (text: string) => void
  ): Promise<ChatResponse>;
}
