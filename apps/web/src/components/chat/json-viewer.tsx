"use client";

import { cn } from "@/lib/utils";

interface JsonViewerProps {
  data: unknown;
  label?: string;
  className?: string;
  highlights?: string[];
}

interface Token {
  text: string;
  type: "key" | "string" | "number" | "boolean" | "null" | "punctuation";
  highlighted?: boolean;
}

function tokenize(json: string, highlights: string[]): Token[] {
  const tokens: Token[] = [];
  // Match JSON tokens: strings, numbers, booleans, null, punctuation
  const regex = /("(?:\\.|[^"\\])*")(\s*:)?|(-?\d+\.?\d*(?:[eE][+-]?\d+)?)\b|(true|false|null)\b|([{}[\]:,])/g;
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(json)) !== null) {
    // Add any whitespace between tokens
    if (match.index > lastIndex) {
      tokens.push({
        text: json.slice(lastIndex, match.index),
        type: "punctuation",
      });
    }

    if (match[1] !== undefined) {
      // String or key
      const isKey = match[2] !== undefined;
      const fieldName = match[1].slice(1, -1); // strip quotes
      const isHighlighted = highlights.includes(fieldName);

      tokens.push({
        text: match[1],
        type: isKey ? "key" : "string",
        highlighted: isHighlighted,
      });

      if (match[2]) {
        tokens.push({ text: match[2], type: "punctuation" });
      }
    } else if (match[3] !== undefined) {
      tokens.push({ text: match[3], type: "number" });
    } else if (match[4] !== undefined) {
      tokens.push({ text: match[4], type: match[4] === "null" ? "null" : "boolean" });
    } else if (match[5] !== undefined) {
      tokens.push({ text: match[5], type: "punctuation" });
    }

    lastIndex = regex.lastIndex;
  }

  // Trailing whitespace
  if (lastIndex < json.length) {
    tokens.push({ text: json.slice(lastIndex), type: "punctuation" });
  }

  return tokens;
}

const colorMap: Record<Token["type"], string> = {
  key: "text-sky-600 font-medium",
  string: "text-emerald-600",
  number: "text-amber-600",
  boolean: "text-purple-600 font-medium",
  null: "text-purple-600 font-medium",
  punctuation: "",
};

export function JsonViewer({
  data,
  label,
  className,
  highlights = [],
}: JsonViewerProps) {
  const json = JSON.stringify(data, null, 2);
  const tokens = tokenize(json, highlights);

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      {label && (
        <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
          {label}
        </span>
      )}
      <pre className="overflow-auto rounded-md border bg-muted/30 p-3 text-xs leading-relaxed">
        {tokens.map((token, i) => {
          const color = colorMap[token.type];
          if (!color && !token.highlighted) {
            return <span key={i}>{token.text}</span>;
          }
          return (
            <span
              key={i}
              className={cn(
                color,
                token.highlighted && "bg-yellow-100 rounded px-0.5"
              )}
            >
              {token.text}
            </span>
          );
        })}
      </pre>
    </div>
  );
}
