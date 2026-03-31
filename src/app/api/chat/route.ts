import { NextRequest, NextResponse } from "next/server";
import { Provider } from "@/lib/constants";
import { getAdapter } from "@/lib/providers";
import type { ChatMessage } from "@/lib/providers/types";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const {
    provider,
    model,
    messages,
    temperature,
    maxTokens,
    apiKey,
    stream: shouldStream,
  } = body as {
    provider: Provider;
    model: string;
    messages: ChatMessage[];
    temperature?: number;
    maxTokens?: number;
    apiKey: string;
    stream?: boolean;
  };

  const adapter = getAdapter(provider);

  if (shouldStream) {
    const encoder = new TextEncoder();
    const readable = new ReadableStream({
      async start(controller) {
        try {
          const result = await adapter.chatStream(
            { model, messages, temperature, maxTokens, stream: true },
            apiKey,
            (chunk) => {
              controller.enqueue(
                encoder.encode(`data: ${JSON.stringify({ type: "chunk", text: chunk })}\n\n`)
              );
            }
          );
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ type: "done", inputTokens: result.inputTokens, outputTokens: result.outputTokens, finishReason: result.finishReason })}\n\n`
            )
          );
          controller.close();
        } catch (err) {
          controller.enqueue(
            encoder.encode(
              `data: ${JSON.stringify({ type: "error", message: err instanceof Error ? err.message : "Unknown error" })}\n\n`
            )
          );
          controller.close();
        }
      },
    });

    return new Response(readable, {
      headers: {
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  }

  try {
    const result = await adapter.chat(
      { model, messages, temperature, maxTokens },
      apiKey
    );
    return NextResponse.json(result);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}
