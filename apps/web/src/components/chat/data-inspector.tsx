"use client";

import { useState, useEffect, useCallback } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { JsonViewer } from "./json-viewer";

/* ------------------------------------------------------------------ */
/*  Field variant mapping                                             */
/* ------------------------------------------------------------------ */

const FIELD_VARIANTS: Record<string, string[]> = {
  body: ["body", "body_id", "Body", "message_body", "content", "text"],
  msg_id: ["msg_id", "message_id", "id", "msgId", "messageId"],
  sent_at: ["sent_at", "sent_at_unix", "sentAt", "timestamp", "date", "created_at"],
  from: ["from", "From", "sender", "sent_by", "author"],
  attachments: ["attachments", "Attachments", "media", "files", "null", "(omit)"],
};

type FieldConfig = Record<string, string>;

const DEFAULT_FIELD_CONFIG: FieldConfig = {
  body: "body",
  msg_id: "msg_id",
  sent_at: "sent_at",
  from: "from",
  attachments: "attachments",
};

/* ------------------------------------------------------------------ */
/*  Templates                                                         */
/* ------------------------------------------------------------------ */

const TEMPLATES: { name: string; description: string; data: Record<string, unknown> }[] = [
  {
    name: "Unix Timestamp",
    description: "sent_at as Unix seconds instead of ISO",
    data: {
      msg_id: "msg_demo_001",
      body: "Hey! Just sent you a tip \u{1F525}",
      from: "fan",
      sent_at: 1739178300,
      attachments: [{ type: "tip", amount: 25 }],
    },
  },
  {
    name: "Human-Readable Date",
    description: 'sent_at as "Feb 18, 2026 10:45 PM"',
    data: {
      msg_id: "msg_demo_002",
      body: "Love the new content drop!",
      from: "fan",
      sent_at: "Feb 18, 2026 10:45 PM",
      attachments: null,
    },
  },
  {
    name: "Null Attachments",
    description: "attachments: null instead of []",
    data: {
      msg_id: "msg_demo_003",
      body: "Thanks for subscribing! Welcome \u{1F495}",
      from: "creator",
      sent_at: "2026-02-20T14:30:00Z",
      attachments: null,
    },
  },
  {
    name: "PPV Content",
    description: "Message with PPV attachment + date-only timestamp",
    data: {
      msg_id: "msg_demo_004",
      body: "Here's your exclusive set! Hope you love it \u{1F49C}",
      from: "creator",
      sent_at: "2026-02-20",
      attachments: [{ type: "ppv", price: 15, label: "Exclusive Drop \u2014 Feb" }],
    },
  },
  {
    name: "Missing Fields",
    description: "No msg_id, no attachments key at all",
    data: {
      body: "Can you do a custom set? Happy to pay premium",
      from: "fan",
      sent_at: 1708444800,
    },
  },
  {
    name: "Multiple Attachments",
    description: "Tip + PPV in one message, Unix timestamp",
    data: {
      msg_id: "msg_demo_006",
      body: "Sent a tip AND unlocked the PPV!",
      from: "fan",
      sent_at: 1740000000,
      attachments: [
        { type: "tip", amount: 50 },
        { type: "ppv", price: 30, label: "VIP Bundle" },
      ],
    },
  },
];

/* ------------------------------------------------------------------ */
/*  Build JSON from field config                                      */
/* ------------------------------------------------------------------ */

function buildJsonFromConfig(
  templateData: Record<string, unknown>,
  fieldConfig: FieldConfig,
): Record<string, unknown> {
  const result: Record<string, unknown> = {};

  for (const [canonical, variant] of Object.entries(fieldConfig)) {
    // Skip omitted fields
    if (variant === "(omit)") continue;

    const value = templateData[canonical];

    // "null" variant => set the value to null
    if (variant === "null") {
      result[variant] = null;
      continue;
    }

    // sent_at_unix: convert ISO string to Unix seconds
    if (variant === "sent_at_unix" && typeof value === "string") {
      const ts = Math.floor(new Date(value).getTime() / 1000);
      result[variant] = isNaN(ts) ? value : ts;
    } else {
      result[variant] = value;
    }
  }

  return result;
}

/* ------------------------------------------------------------------ */
/*  Component                                                         */
/* ------------------------------------------------------------------ */

interface SendResult {
  raw: object;
  normalised: object;
}

interface DataInspectorProps {
  conversationId: string | null;
  open: boolean;
  onClose: () => void;
}

export function DataInspector({ conversationId, open, onClose }: DataInspectorProps) {
  const [selectedTemplate, setSelectedTemplate] = useState(0);
  const [fieldConfig, setFieldConfig] = useState<FieldConfig>({ ...DEFAULT_FIELD_CONFIG });
  const [jsonValue, setJsonValue] = useState(
    JSON.stringify(TEMPLATES[0].data, null, 2),
  );
  const [lastResult, setLastResult] = useState<SendResult | null>(null);
  const [sending, setSending] = useState(false);
  const [jsonError, setJsonError] = useState<string | null>(null);
  const queryClient = useQueryClient();

  /* ---------- rebuild JSON when template or field config changes --- */

  const rebuildJson = useCallback(
    (templateIndex: number, config: FieldConfig) => {
      const built = buildJsonFromConfig(TEMPLATES[templateIndex].data, config);
      const str = JSON.stringify(built, null, 2);
      setJsonValue(str);
      setJsonError(null);
    },
    [],
  );

  function handleTemplateChange(index: number) {
    setSelectedTemplate(index);
    setLastResult(null);
    rebuildJson(index, fieldConfig);
  }

  function handleFieldChange(canonical: string, variant: string) {
    const next = { ...fieldConfig, [canonical]: variant };
    setFieldConfig(next);
    rebuildJson(selectedTemplate, next);
  }

  function handleJsonChange(value: string) {
    setJsonValue(value);
    try {
      JSON.parse(value);
      setJsonError(null);
    } catch {
      setJsonError("Invalid JSON");
    }
  }

  /* ---------- send ------------------------------------------------ */

  async function handleSend() {
    if (!conversationId) return;
    if (jsonError) {
      toast.error("Invalid JSON \u2014 fix the syntax before sending");
      return;
    }

    setSending(true);
    try {
      const parsed = JSON.parse(jsonValue);
      const res = await fetch(`/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ raw: parsed }),
      });
      const json = await res.json();
      if (json.success) {
        setLastResult({ raw: parsed, normalised: json.data });

        queryClient.setQueryData(
          ["messages", conversationId],
          (old: { messages: unknown[] } | undefined) =>
            old ? { ...old, messages: [...old.messages, json.data] } : old,
        );

        toast.success("Message normalised and delivered to chat");
      } else {
        toast.error(json.error?.message ?? "Failed to send message");
      }
    } catch (err) {
      toast.error(
        err instanceof Error ? err.message : "Failed to send message",
      );
    } finally {
      setSending(false);
    }
  }

  /* ---------- stop Escape from deselecting the conversation ------- */

  useEffect(() => {
    if (!open) return;
    function stopEscape(e: KeyboardEvent) {
      if (e.key === "Escape") e.stopPropagation();
    }
    window.addEventListener("keydown", stopEscape, true);
    return () => window.removeEventListener("keydown", stopEscape, true);
  }, [open]);

  /* ---------- render ---------------------------------------------- */

  return (
    <Dialog open={open} onClose={onClose}>
      <DialogHeader>
        <DialogTitle>Data Inspector</DialogTitle>
        <DialogDescription>
          Send raw messy data &mdash; see how middleware normalises it
        </DialogDescription>
      </DialogHeader>

      <DialogContent className="space-y-4 overflow-y-auto max-h-[calc(85vh-10rem)]">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {/* Left column: template + field config */}
          <div className="space-y-4">
            {/* Template picker */}
            <div>
              <label className="text-xs font-medium text-muted-foreground">
                Template
              </label>
              <select
                value={selectedTemplate}
                onChange={(e) => handleTemplateChange(Number(e.target.value))}
                className="mt-1 w-full rounded-md border border-input bg-transparent px-3 py-1.5 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                {TEMPLATES.map((t, i) => (
                  <option key={i} value={i}>
                    {t.name}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-muted-foreground">
                {TEMPLATES[selectedTemplate].description}
              </p>
            </div>

            {/* Field name dropdowns */}
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">
                Field Names
              </label>
              {Object.entries(FIELD_VARIANTS).map(([canonical, variants]) => (
                <div key={canonical} className="flex items-center gap-2">
                  <span className="w-24 shrink-0 text-xs font-mono text-muted-foreground">
                    {canonical}
                  </span>
                  <select
                    value={fieldConfig[canonical]}
                    onChange={(e) => handleFieldChange(canonical, e.target.value)}
                    className="w-full rounded-md border border-input bg-transparent px-2 py-1 text-xs shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  >
                    {variants.map((v) => (
                      <option key={v} value={v}>
                        {v}
                      </option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
          </div>

          {/* Right column: JSON textarea */}
          <div className="flex flex-col">
            <div className="flex items-center justify-between">
              <label className="text-xs font-medium text-muted-foreground">
                Raw Message JSON
              </label>
              {jsonError && (
                <span className="text-xs text-red-500">{jsonError}</span>
              )}
            </div>
            <textarea
              value={jsonValue}
              onChange={(e) => handleJsonChange(e.target.value)}
              spellCheck={false}
              className="mt-1 flex-1 min-h-[220px] w-full resize-none rounded-md border border-input bg-muted/30 px-3 py-2 font-mono text-xs leading-relaxed shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            />
          </div>
        </div>

        {/* Result comparison (full width) */}
        {lastResult && (
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs font-medium text-muted-foreground">
                Normalisation Result
              </span>
              <div className="h-px flex-1 bg-border" />
            </div>

            <div className="rounded-lg border border-amber-200 bg-amber-50 p-2.5 text-xs text-amber-800">
              The raw data was normalised by the backend middleware before
              reaching the frontend. Compare the changes below.
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <div className="mb-1 flex items-center gap-1.5">
                  <Badge
                    variant="outline"
                    className="text-[10px] text-red-600 border-red-200"
                  >
                    RAW INPUT
                  </Badge>
                  <span className="text-[10px] text-muted-foreground">
                    What was sent to the API
                  </span>
                </div>
                <JsonViewer
                  data={lastResult.raw}
                  highlights={["sent_at", "msg_id", "attachments"]}
                />
              </div>

              <div>
                <div className="mb-1 flex items-center gap-1.5">
                  <Badge
                    variant="outline"
                    className="text-[10px] text-emerald-600 border-emerald-200"
                  >
                    NORMALISED
                  </Badge>
                  <span className="text-[10px] text-muted-foreground">
                    What the frontend received
                  </span>
                </div>
                <JsonViewer
                  data={lastResult.normalised}
                  highlights={["sentAt", "id", "attachments"]}
                />
              </div>
            </div>
          </div>
        )}
      </DialogContent>

      <DialogFooter>
        <Button onClick={onClose} variant="outline" size="sm">
          Close
        </Button>
        <Button
          onClick={handleSend}
          disabled={!conversationId || sending || !!jsonError}
          size="sm"
        >
          {!conversationId
            ? "Select a conversation first"
            : sending
              ? "Sending..."
              : "Send to Chat"}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
