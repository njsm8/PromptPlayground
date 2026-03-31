import { getModelById } from "./constants";

export function estimateCost(
  modelId: string,
  inputTokens: number,
  outputTokens: number
): number {
  const model = getModelById(modelId);
  if (!model) return 0;
  return (
    (inputTokens / 1000) * model.inputPricePer1k +
    (outputTokens / 1000) * model.outputPricePer1k
  );
}

export function formatCost(cost: number): string {
  if (cost < 0.001) return `$${cost.toFixed(6)}`;
  if (cost < 0.01) return `$${cost.toFixed(4)}`;
  return `$${cost.toFixed(3)}`;
}

export function formatTokenRate(tokens: number, ms: number): string {
  if (ms <= 0) return "—";
  return `${((tokens / ms) * 1000).toFixed(1)} tok/s`;
}
