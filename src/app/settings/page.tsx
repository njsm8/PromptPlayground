"use client";

import { Provider } from "@/lib/constants";
import { ApiKeyForm } from "@/components/api-key-form";
import { useSettings } from "@/hooks/use-settings";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useTheme } from "next-themes";
import { Sun, Moon, Monitor, Download, Upload } from "lucide-react";
import { db } from "@/lib/db";
import { toast } from "sonner";

const API_PROVIDERS = [Provider.OpenAI, Provider.Anthropic, Provider.Google] as const;

export default function SettingsPage() {
  const { saveKey, getKey } = useSettings();
  const { theme, setTheme } = useTheme();

  const exportData = async () => {
    const prompts = await db.prompts.toArray();
    const comparisons = await db.comparisons.toArray();
    const blob = new Blob(
      [JSON.stringify({ prompts, comparisons }, null, 2)],
      { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `prompt-playground-export-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Data exported");
  };

  const importData = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        if (data.prompts) {
          await db.prompts.bulkAdd(
            data.prompts.map((p: Record<string, unknown>) => ({
              ...p,
              id: undefined,
              createdAt: new Date(p.createdAt as string),
            }))
          );
        }
        if (data.comparisons) {
          await db.comparisons.bulkAdd(
            data.comparisons.map((c: Record<string, unknown>) => ({
              ...c,
              id: undefined,
              createdAt: new Date(c.createdAt as string),
            }))
          );
        }
        toast.success("Data imported successfully");
      } catch {
        toast.error("Failed to import data");
      }
    };
    input.click();
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
        <p className="text-sm text-muted-foreground">
          Configure API keys, theme, and manage data.
        </p>
      </div>

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">API Keys</h3>
        <p className="text-sm text-muted-foreground">
          Keys are stored locally in your browser and never sent to our servers.
        </p>
        {API_PROVIDERS.map((p) => (
          <ApiKeyForm
            key={p}
            provider={p}
            currentKey={getKey(p)}
            onSave={(key) => saveKey(p, key)}
          />
        ))}
      </div>

      <Separator />

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Theme</h3>
        <div className="flex gap-2">
          <Button
            variant={theme === "light" ? "default" : "outline"}
            size="sm"
            onClick={() => setTheme("light")}
            className="gap-2"
          >
            <Sun className="h-4 w-4" /> Light
          </Button>
          <Button
            variant={theme === "dark" ? "default" : "outline"}
            size="sm"
            onClick={() => setTheme("dark")}
            className="gap-2"
          >
            <Moon className="h-4 w-4" /> Dark
          </Button>
          <Button
            variant={theme === "system" ? "default" : "outline"}
            size="sm"
            onClick={() => setTheme("system")}
            className="gap-2"
          >
            <Monitor className="h-4 w-4" /> System
          </Button>
        </div>
      </div>

      <Separator />

      <div className="space-y-4">
        <h3 className="text-lg font-semibold">Data</h3>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={exportData} className="gap-2">
            <Download className="h-4 w-4" /> Export
          </Button>
          <Button variant="outline" size="sm" onClick={importData} className="gap-2">
            <Upload className="h-4 w-4" /> Import
          </Button>
        </div>
      </div>
    </div>
  );
}
