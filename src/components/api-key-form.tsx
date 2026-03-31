"use client";

import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Provider, PROVIDER_LABELS } from "@/lib/constants";
import { Eye, EyeOff, Check, X, Loader2 } from "lucide-react";
import { toast } from "sonner";

interface ApiKeyFormProps {
  provider: Provider;
  currentKey: string;
  onSave: (key: string) => void;
}

export function ApiKeyForm({ provider, currentKey, onSave }: ApiKeyFormProps) {
  const [key, setKey] = useState(currentKey);
  const [showKey, setShowKey] = useState(false);
  const [testing, setTesting] = useState(false);

  const hasKey = !!key.trim();
  const isChanged = key !== currentKey;

  const testConnection = async () => {
    if (!key.trim()) return;
    setTesting(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          provider,
          model:
            provider === Provider.OpenAI
              ? "gpt-4o-mini"
              : provider === Provider.Anthropic
                ? "claude-haiku-4-5-20251001"
                : "gemini-2.0-flash",
          messages: [{ role: "user", content: "Say hi" }],
          temperature: 0.5,
          maxTokens: 10,
          apiKey: key,
          stream: false,
        }),
      });

      if (res.ok) {
        toast.success(`${PROVIDER_LABELS[provider]} connection successful!`);
      } else {
        const err = await res.json();
        toast.error(`Connection failed: ${err.error || "Unknown error"}`);
      }
    } catch (err) {
      toast.error(`Connection failed: ${err instanceof Error ? err.message : "Network error"}`);
    } finally {
      setTesting(false);
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">{PROVIDER_LABELS[provider]}</CardTitle>
          <Badge variant={hasKey ? "default" : "secondary"}>
            {hasKey ? "Configured" : "Not Set"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Input
              type={showKey ? "text" : "password"}
              value={key}
              onChange={(e) => setKey(e.target.value)}
              placeholder={`Enter ${PROVIDER_LABELS[provider]} API key...`}
            />
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
              onClick={() => setShowKey(!showKey)}
            >
              {showKey ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            </Button>
          </div>
        </div>
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={testConnection}
            disabled={!hasKey || testing}
          >
            {testing ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" /> : null}
            Test
          </Button>
          <Button
            size="sm"
            onClick={() => {
              onSave(key);
              toast.success("API key saved");
            }}
            disabled={!isChanged}
          >
            <Check className="mr-1 h-3.5 w-3.5" />
            Save
          </Button>
          {hasKey && (
            <Button
              size="sm"
              variant="destructive"
              onClick={() => {
                setKey("");
                onSave("");
                toast.info("API key removed");
              }}
            >
              <X className="mr-1 h-3.5 w-3.5" />
              Remove
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
