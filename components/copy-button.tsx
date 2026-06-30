"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function CopyButton({ text, className }: { text: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <button
      onClick={handleCopy}
      className={cn(
        "shrink-0 inline-flex items-center justify-center h-8 w-8 rounded-md border border-input hover:bg-secondary transition-colors",
        copied && "bg-green-50 border-green-300",
        className
      )}
      aria-label="Copy to clipboard"
      type="button"
    >
      {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4 text-muted-foreground" />}
    </button>
  );
}
