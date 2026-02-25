import type { Message, Attachment, RawMessage, RawAttachment } from "../../types";
import { normaliseTimestamp } from "./timestamps";

function normaliseAttachment(raw: RawAttachment): Attachment {
  if (raw.type === "tip") {
    return { type: "tip", amount: raw.amount ?? 0 };
  }
  return { type: "ppv", price: raw.price ?? 0, label: raw.label ?? "" };
}

/**
 * Fuzzy-find a field value from the raw object.
 * Tries exact match first, then looks for any key containing the target name.
 * e.g. "body" matches "body", "bodyeee", "message_body", "Body", etc.
 */
function fuzzyField(raw: Record<string, unknown>, target: string): unknown {
  // Exact match
  if (raw[target] !== undefined) return raw[target];

  // Case-insensitive contains match
  const lower = target.toLowerCase();
  for (const key of Object.keys(raw)) {
    if (key.toLowerCase().includes(lower)) return raw[key];
  }

  return undefined;
}

export function normaliseMessage(raw: RawMessage): Message {
  const r = raw as Record<string, unknown>;

  const body = (fuzzyField(r, "body") as string) ?? "(empty body)";
  const from = (fuzzyField(r, "from") as string) ?? "fan";
  const sentAt = (fuzzyField(r, "sent_at") ?? fuzzyField(r, "sentAt") ?? fuzzyField(r, "sent") ?? new Date().toISOString()) as string | number;
  const baseId = (fuzzyField(r, "msg_id") ?? fuzzyField(r, "id") ?? "msg") as string;
  const msgId = `${baseId}_${Date.now()}`;
  const attachments = (fuzzyField(r, "attachment") as RawAttachment[] | null) ?? [];

  return {
    id: msgId,
    body,
    from: from as Message["from"],
    sentAt: normaliseTimestamp(sentAt),
    attachments: Array.isArray(attachments) ? attachments.map(normaliseAttachment) : [],
  };
}

export function normaliseMessages(rawMessages: RawMessage[]): Message[] {
  return rawMessages
    .map(normaliseMessage)
    .sort((a, b) => new Date(a.sentAt).getTime() - new Date(b.sentAt).getTime());
}
