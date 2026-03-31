"use client";

import { useState, useEffect, useCallback } from "react";
import { Provider } from "@/lib/constants";
import { getApiKey, setApiKey, hasApiKey } from "@/lib/storage";

export function useSettings() {
  const [configured, setConfigured] = useState<Record<Provider, boolean>>({
    [Provider.OpenAI]: false,
    [Provider.Anthropic]: false,
    [Provider.Google]: false,
    [Provider.Ollama]: true,
  });

  const refresh = useCallback(() => {
    setConfigured({
      [Provider.OpenAI]: hasApiKey(Provider.OpenAI),
      [Provider.Anthropic]: hasApiKey(Provider.Anthropic),
      [Provider.Google]: hasApiKey(Provider.Google),
      [Provider.Ollama]: true,
    });
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const saveKey = useCallback(
    (provider: Provider, key: string) => {
      setApiKey(provider, key);
      refresh();
    },
    [refresh]
  );

  const getKey = useCallback((provider: Provider) => {
    return getApiKey(provider);
  }, []);

  return { configured, saveKey, getKey, refresh };
}
