"use client";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Copy, Check } from "lucide-react";
import { useState, useCallback } from "react";

interface ResponseViewerProps {
  content: string;
  isLoading: boolean;
  error: string | null;
  title?: string;
}

export function ResponseViewer({ content, isLoading, error, title = "Response" }: ResponseViewerProps) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = useCallback(async () => {
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [content]);

  return (
    <Card className="flex flex-col h-full">
      <CardHeader className="flex flex-row items-center justify-between py-3 px-4">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        {content && (
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={copyToClipboard}>
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
          </Button>
        )}
      </CardHeader>
      <CardContent className="flex-1 px-4 pb-4 pt-0">
        <ScrollArea className="h-full max-h-[500px]">
          {error ? (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          ) : content ? (
            <div className="prose prose-sm dark:prose-invert max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
            </div>
          ) : isLoading ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="h-2 w-2 animate-pulse rounded-full bg-primary" />
              Generating...
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Response will appear here after sending a prompt.
            </p>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
