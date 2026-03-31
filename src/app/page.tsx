"use client";

import { useState } from "react";
import { Provider, getModelsForProvider } from "@/lib/constants";
import { ModelSelector } from "@/components/model-selector";
import { PromptEditor } from "@/components/prompt-editor";
import { ResponseViewer } from "@/components/response-viewer";
import { TokenStats } from "@/components/token-stats";
import { Separator } from "@/components/ui/separator";
import { useChat } from "@/hooks/use-chat";

export default function PlaygroundPage() {
  const [provider, setProvider] = useState<Provider>(Provider.OpenAI);
  const [model, setModel] = useState(getModelsForProvider(Provider.OpenAI)[0]?.id ?? "");
  const [systemPrompt, setSystemPrompt] = useState("");
  const [userPrompt, setUserPrompt] = useState("");
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(2048);

  const chat = useChat();

  const handleSend = () => {
    if (!userPrompt.trim()) return;
    chat.send(provider, model, systemPrompt, userPrompt, temperature, maxTokens);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Playground</h2>
        <p className="text-sm text-muted-foreground">
          Test prompts against different LLM providers and models.
        </p>
      </div>

      <ModelSelector
        provider={provider}
        model={model}
        onProviderChange={setProvider}
        onModelChange={setModel}
      />

      <PromptEditor
        systemPrompt={systemPrompt}
        userPrompt={userPrompt}
        temperature={temperature}
        maxTokens={maxTokens}
        isLoading={chat.isLoading}
        onSystemPromptChange={setSystemPrompt}
        onUserPromptChange={setUserPrompt}
        onTemperatureChange={setTemperature}
        onMaxTokensChange={setMaxTokens}
        onSend={handleSend}
        onAbort={chat.abort}
      />

      <Separator />

      <ResponseViewer
        content={chat.response}
        isLoading={chat.isLoading}
        error={chat.error}
      />

      <TokenStats
        inputTokens={chat.inputTokens}
        outputTokens={chat.outputTokens}
        cost={chat.cost}
        latencyMs={chat.latencyMs}
        isLoading={chat.isLoading}
      />
    </div>
  );
}
