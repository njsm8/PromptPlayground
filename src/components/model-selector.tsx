"use client";

import { useState, useEffect } from "react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Provider, PROVIDER_LABELS, getModelsForProvider, type ModelInfo } from "@/lib/constants";
import { hasApiKey } from "@/lib/storage";
import { listOllamaModels, type OllamaModel } from "@/lib/providers/ollama";

interface ModelSelectorProps {
  provider: Provider;
  model: string;
  onProviderChange: (provider: Provider) => void;
  onModelChange: (model: string) => void;
}

export function ModelSelector({
  provider,
  model,
  onProviderChange,
  onModelChange,
}: ModelSelectorProps) {
  const [ollamaModels, setOllamaModels] = useState<OllamaModel[]>([]);

  useEffect(() => {
    if (provider === Provider.Ollama) {
      listOllamaModels().then(setOllamaModels);
    }
  }, [provider]);

  const availableProviders = Object.values(Provider).filter((p) => hasApiKey(p as Provider));

  const models: { id: string; name: string }[] =
    provider === Provider.Ollama
      ? ollamaModels.map((m) => ({ id: m.name, name: m.name }))
      : getModelsForProvider(provider).map((m) => ({ id: m.id, name: m.name }));

  return (
    <div className="flex gap-2">
      <Select
        value={provider}
        onValueChange={(v: string | null) => {
          if (!v) return;
          const newProvider = v as Provider;
          onProviderChange(newProvider);
          const newModels =
            newProvider === Provider.Ollama ? [] : getModelsForProvider(newProvider);
          if (newModels.length > 0) {
            onModelChange(newModels[0].id);
          }
        }}
      >
        <SelectTrigger className="w-[160px]">
          <SelectValue placeholder="Provider" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Providers</SelectLabel>
            {availableProviders.map((p) => (
              <SelectItem key={p} value={p}>
                {PROVIDER_LABELS[p as Provider]}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>

      <Select value={model} onValueChange={(v: string | null) => { if (v) onModelChange(v); }}>
        <SelectTrigger className="w-[200px]">
          <SelectValue placeholder="Model" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>Models</SelectLabel>
            {models.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.name}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}
