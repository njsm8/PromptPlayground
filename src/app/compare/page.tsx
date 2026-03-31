"use client";

import { useState, useCallback } from "react";
import { Provider, getModelsForProvider, PROVIDER_LABELS, MODEL_CATALOG } from "@/lib/constants";
import { getApiKey, hasApiKey } from "@/lib/storage";
import { estimateCost } from "@/lib/token-counter";
import { PromptEditor } from "@/components/prompt-editor";
import { ComparisonPanel, type ModelSlot } from "@/components/comparison-panel";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus } from "lucide-react";

export default function ComparePage() {
  const [systemPrompt, setSystemPrompt] = useState("");
  const [userPrompt, setUserPrompt] = useState("");
  const [temperature, setTemperature] = useState(0.7);
  const [maxTokens, setMaxTokens] = useState(2048);
  const [slots, setSlots] = useState<ModelSlot[]>([]);
  const [addModel, setAddModel] = useState("");
  const isLoading = slots.some((s) => s.isLoading);

  const availableModels = MODEL_CATALOG.filter((m) => hasApiKey(m.provider));

  const handleAddModel = () => {
    if (!addModel) return;
    const info = MODEL_CATALOG.find((m) => m.id === addModel);
    if (!info) return;

    setSlots((prev) => [
      ...prev,
      {
        provider: info.provider,
        model: info.id,
        modelName: info.name,
        response: "",
        isLoading: false,
        error: null,
        inputTokens: 0,
        outputTokens: 0,
        cost: 0,
        latencyMs: 0,
      },
    ]);
    setAddModel("");
  };

  const handleRemoveSlot = (index: number) => {
    setSlots((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSend = useCallback(() => {
    if (!userPrompt.trim() || slots.length === 0) return;

    const messages: { role: "system" | "user" | "assistant"; content: string }[] = [];
    if (systemPrompt.trim()) {
      messages.push({ role: "system" as const, content: systemPrompt.trim() });
    }
    messages.push({ role: "user" as const, content: userPrompt.trim() });

    setSlots((prev) =>
      prev.map((s) => ({
        ...s,
        response: "",
        isLoading: true,
        error: null,
        inputTokens: 0,
        outputTokens: 0,
        cost: 0,
        latencyMs: 0,
      }))
    );

    slots.forEach((slot, index) => {
      const startTime = performance.now();
      const apiKey = getApiKey(slot.provider);

      fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider: slot.provider,
          model: slot.model,
          messages,
          temperature,
          maxTokens,
          apiKey,
          stream: true,
        }),
      })
        .then(async (res) => {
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
                setSlots((prev) =>
                  prev.map((s, i) =>
                    i === index ? { ...s, response: fullResponse } : s
                  )
                );
              } else if (json.type === "done") {
                const latencyMs = Math.round(performance.now() - startTime);
                const cost = estimateCost(slot.model, json.inputTokens, json.outputTokens);
                setSlots((prev) =>
                  prev.map((s, i) =>
                    i === index
                      ? {
                          ...s,
                          isLoading: false,
                          inputTokens: json.inputTokens,
                          outputTokens: json.outputTokens,
                          cost,
                          latencyMs,
                        }
                      : s
                  )
                );
              } else if (json.type === "error") {
                throw new Error(json.message);
              }
            }
          }
        })
        .catch((err) => {
          setSlots((prev) =>
            prev.map((s, i) =>
              i === index
                ? {
                    ...s,
                    isLoading: false,
                    error: err instanceof Error ? err.message : "Unknown error",
                  }
                : s
            )
          );
        });
    });
  }, [userPrompt, systemPrompt, temperature, maxTokens, slots]);

  const handleAbort = () => {
    // Can't abort individual SSE streams easily; just mark all as done
    setSlots((prev) => prev.map((s) => ({ ...s, isLoading: false })));
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Compare</h2>
        <p className="text-sm text-muted-foreground">
          Send the same prompt to multiple models and compare responses.
        </p>
      </div>

      <div className="flex items-end gap-2">
        <Select value={addModel} onValueChange={(v) => setAddModel(v ?? "")}>
          <SelectTrigger className="w-[280px]">
            <SelectValue placeholder="Select a model to add..." />
          </SelectTrigger>
          <SelectContent>
            {Object.values(Provider)
              .filter((p) => hasApiKey(p as Provider))
              .map((p) => (
                <SelectGroup key={p}>
                  <SelectLabel>{PROVIDER_LABELS[p as Provider]}</SelectLabel>
                  {getModelsForProvider(p as Provider).map((m) => (
                    <SelectItem key={m.id} value={m.id}>
                      {m.name}
                    </SelectItem>
                  ))}
                </SelectGroup>
              ))}
          </SelectContent>
        </Select>
        <Button onClick={handleAddModel} disabled={!addModel} className="gap-2">
          <Plus className="h-4 w-4" /> Add
        </Button>
      </div>

      <PromptEditor
        systemPrompt={systemPrompt}
        userPrompt={userPrompt}
        temperature={temperature}
        maxTokens={maxTokens}
        isLoading={isLoading}
        onSystemPromptChange={setSystemPrompt}
        onUserPromptChange={setUserPrompt}
        onTemperatureChange={setTemperature}
        onMaxTokensChange={setMaxTokens}
        onSend={handleSend}
        onAbort={handleAbort}
      />

      <Separator />

      <ComparisonPanel slots={slots} onRemoveSlot={handleRemoveSlot} />
    </div>
  );
}
