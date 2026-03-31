"use client";

import { Badge } from "@/components/ui/badge";
import { formatCost, formatTokenRate } from "@/lib/token-counter";

interface TokenStatsProps {
  inputTokens: number;
  outputTokens: number;
  cost: number;
  latencyMs: number;
  isLoading: boolean;
}

export function TokenStats({ inputTokens, outputTokens, cost, latencyMs, isLoading }: TokenStatsProps) {
  if (isLoading || (!inputTokens && !outputTokens)) return null;

  return (
    <div className="flex flex-wrap gap-2">
      <Badge variant="secondary" className="font-mono text-xs">
        In: {inputTokens.toLocaleString()}
      </Badge>
      <Badge variant="secondary" className="font-mono text-xs">
        Out: {outputTokens.toLocaleString()}
      </Badge>
      <Badge variant="secondary" className="font-mono text-xs">
        Cost: {formatCost(cost)}
      </Badge>
      <Badge variant="secondary" className="font-mono text-xs">
        Latency: {(latencyMs / 1000).toFixed(2)}s
      </Badge>
      <Badge variant="secondary" className="font-mono text-xs">
        Speed: {formatTokenRate(outputTokens, latencyMs)}
      </Badge>
    </div>
  );
}
