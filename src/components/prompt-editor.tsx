"use client";

import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Send, Square } from "lucide-react";
import { useCallback } from "react";

interface PromptEditorProps {
  systemPrompt: string;
  userPrompt: string;
  temperature: number;
  maxTokens: number;
  isLoading: boolean;
  onSystemPromptChange: (v: string) => void;
  onUserPromptChange: (v: string) => void;
  onTemperatureChange: (v: number) => void;
  onMaxTokensChange: (v: number) => void;
  onSend: () => void;
  onAbort: () => void;
}

export function PromptEditor({
  systemPrompt,
  userPrompt,
  temperature,
  maxTokens,
  isLoading,
  onSystemPromptChange,
  onUserPromptChange,
  onTemperatureChange,
  onMaxTokensChange,
  onSend,
  onAbort,
}: PromptEditorProps) {
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter" && !isLoading) {
        e.preventDefault();
        onSend();
      }
    },
    [isLoading, onSend]
  );

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Label htmlFor="system-prompt" className="mb-1.5 block text-sm font-medium">
          System Prompt
        </Label>
        <Textarea
          id="system-prompt"
          placeholder="You are a helpful assistant..."
          value={systemPrompt}
          onChange={(e) => onSystemPromptChange(e.target.value)}
          onKeyDown={handleKeyDown}
          className="min-h-[80px] resize-y"
        />
      </div>

      <div>
        <Label htmlFor="user-prompt" className="mb-1.5 block text-sm font-medium">
          User Prompt
        </Label>
        <Textarea
          id="user-prompt"
          placeholder="Enter your prompt here..."
          value={userPrompt}
          onChange={(e) => onUserPromptChange(e.target.value)}
          onKeyDown={handleKeyDown}
          className="min-h-[120px] resize-y"
          autoFocus
        />
      </div>

      <div className="flex flex-wrap items-end gap-6">
        <div className="flex-1 min-w-[180px]">
          <Label className="mb-1.5 block text-sm font-medium">
            Temperature: {temperature.toFixed(2)}
          </Label>
          <Slider
            value={[temperature]}
            onValueChange={(v) => onTemperatureChange(Array.isArray(v) ? v[0] : v)}
            min={0}
            max={2}
            step={0.01}
          />
        </div>

        <div className="min-w-[140px]">
          <Label className="mb-1.5 block text-sm font-medium">
            Max Tokens: {maxTokens}
          </Label>
          <Slider
            value={[maxTokens]}
            onValueChange={(v) => onMaxTokensChange(Array.isArray(v) ? v[0] : v)}
            min={64}
            max={16384}
            step={64}
          />
        </div>

        <div>
          {isLoading ? (
            <Button variant="destructive" onClick={onAbort} className="gap-2">
              <Square className="h-4 w-4" />
              Stop
            </Button>
          ) : (
            <Button
              onClick={onSend}
              disabled={!userPrompt.trim()}
              className="gap-2"
            >
              <Send className="h-4 w-4" />
              Send
              <kbd className="ml-1 hidden rounded bg-primary-foreground/20 px-1.5 py-0.5 text-xs font-mono sm:inline">
                Ctrl+Enter
              </kbd>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
