"use client";

import { useState } from "react";
import { useHistory } from "@/hooks/use-history";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Search, Trash2, Eye, Trash } from "lucide-react";
import { formatCost } from "@/lib/token-counter";
import { PROVIDER_LABELS, Provider } from "@/lib/constants";
import type { PromptRecord } from "@/lib/db";

export default function HistoryPage() {
  const { prompts, deletePrompt, clearHistory, searchHistory } = useHistory();
  const [search, setSearch] = useState("");
  const [filtered, setFiltered] = useState<PromptRecord[] | null>(null);
  const [selected, setSelected] = useState<PromptRecord | null>(null);

  const displayPrompts = filtered ?? prompts;

  const handleSearch = async (q: string) => {
    setSearch(q);
    if (!q.trim()) {
      setFiltered(null);
      return;
    }
    const results = await searchHistory(q);
    setFiltered(results);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">History</h2>
          <p className="text-sm text-muted-foreground">
            {prompts.length} saved prompt{prompts.length !== 1 ? "s" : ""}
          </p>
        </div>
        {prompts.length > 0 && (
          <Button
            variant="outline"
            size="sm"
            className="gap-2 text-destructive"
            onClick={() => {
              if (confirm("Clear all history?")) clearHistory();
            }}
          >
            <Trash className="h-4 w-4" /> Clear All
          </Button>
        )}
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search prompts, responses, models..."
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <ScrollArea className="h-[calc(100vh-250px)]">
        <div className="space-y-3">
          {displayPrompts.length === 0 ? (
            <p className="py-12 text-center text-sm text-muted-foreground">
              {search ? "No results found." : "No history yet. Send a prompt to get started."}
            </p>
          ) : (
            displayPrompts.map((p) => (
              <Card key={p.id} className="group">
                <CardHeader className="py-3 px-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {PROVIDER_LABELS[p.provider as Provider] ?? p.provider}
                      </Badge>
                      <span className="text-sm font-medium">{p.model}</span>
                      <span className="text-xs text-muted-foreground">
                        {new Date(p.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Dialog>
                        <DialogTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7"
                            />
                          }
                          onClick={() => setSelected(p)}
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl max-h-[80vh] overflow-auto">
                          <DialogHeader>
                            <DialogTitle>Prompt Details</DialogTitle>
                          </DialogHeader>
                          {selected && (
                            <div className="space-y-4 text-sm">
                              <div className="flex gap-2">
                                <Badge variant="outline">{selected.provider}</Badge>
                                <Badge variant="outline">{selected.model}</Badge>
                                <Badge variant="secondary">
                                  {formatCost(selected.cost)}
                                </Badge>
                              </div>
                              {selected.systemPrompt && (
                                <div>
                                  <p className="font-medium mb-1">System Prompt</p>
                                  <pre className="whitespace-pre-wrap rounded bg-muted p-3">
                                    {selected.systemPrompt}
                                  </pre>
                                </div>
                              )}
                              <div>
                                <p className="font-medium mb-1">User Prompt</p>
                                <pre className="whitespace-pre-wrap rounded bg-muted p-3">
                                  {selected.userPrompt}
                                </pre>
                              </div>
                              <Separator />
                              <div>
                                <p className="font-medium mb-1">Response</p>
                                <pre className="whitespace-pre-wrap rounded bg-muted p-3">
                                  {selected.response}
                                </pre>
                              </div>
                            </div>
                          )}
                        </DialogContent>
                      </Dialog>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-destructive"
                        onClick={() => p.id && deletePrompt(p.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="px-4 pb-3 pt-0">
                  <p className="text-sm line-clamp-2 text-muted-foreground">
                    {p.userPrompt}
                  </p>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
