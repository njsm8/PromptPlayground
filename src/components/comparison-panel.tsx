"use client";

import { useState, useCallback } from "react";
import { Provider, getModelsForProvider, PROVIDER_LABELS, type ModelInfo } from "@/lib/constants";
import { getApiKey } from "@/lib/storage";
import { estimateCost } from "@/lib/token-counter";
import { ResponseViewer } from "./response-viewer";
import { TokenStats } from "./token-stats";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";

interface ModelSlot {
  provider: Provider;
  model: string;
  modelName: string;
  response: string;
  isLoading: boolean;
  error: string | null;
  inputTokens: number;
  outputTokens: number;
  cost: number;
  latencyMs: number;
}

interface ComparisonPanelProps {
  slots: ModelSlot[];
  onRemoveSlot: (index: number) => void;
}

export function ComparisonPanel({ slots, onRemoveSlot }: ComparisonPanelProps) {
  if (slots.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        Add models above to compare responses side by side.
      </p>
    );
  }

  const gridCols =
    slots.length === 1
      ? "grid-cols-1"
      : slots.length === 2
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

  return (
    <div className={`grid gap-4 ${gridCols}`}>
      {slots.map((slot, i) => (
        <div key={`${slot.provider}-${slot.model}-${i}`} className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge variant="outline">{PROVIDER_LABELS[slot.provider]}</Badge>
              <span className="text-sm font-medium">{slot.modelName}</span>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={() => onRemoveSlot(i)}
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
          <ResponseViewer
            content={slot.response}
            isLoading={slot.isLoading}
            error={slot.error}
            title={slot.modelName}
          />
          <TokenStats
            inputTokens={slot.inputTokens}
            outputTokens={slot.outputTokens}
            cost={slot.cost}
            latencyMs={slot.latencyMs}
            isLoading={slot.isLoading}
          />
        </div>
      ))}
    </div>
  );
}

export type { ModelSlot };
