"use client";

import type { Message } from "@/lib/data-layer";
import { AttachmentBadge } from "./attachment-badge";
import { cn, formatRelativeTime } from "@/lib/utils";

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isCreator = message.from === "creator";

  return (
    <div
      className={cn("flex", isCreator ? "justify-end" : "justify-start")}
    >
      <div
        className={cn(
          "max-w-[75%] rounded-2xl px-4 py-2.5",
          isCreator
            ? "rounded-br-md bg-primary text-primary-foreground"
            : "rounded-bl-md bg-muted text-foreground"
        )}
      >
        <p className="text-sm whitespace-pre-wrap">{message.body}</p>
        {message.attachments.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {message.attachments.map((att, i) => (
              <AttachmentBadge key={i} attachment={att} />
            ))}
          </div>
        )}
        <p
          className={cn(
            "mt-1 text-[10px]",
            isCreator ? "text-primary-foreground/60" : "text-muted-foreground"
          )}
        >
          {formatRelativeTime(message.sentAt)}
        </p>
      </div>
    </div>
  );
}
