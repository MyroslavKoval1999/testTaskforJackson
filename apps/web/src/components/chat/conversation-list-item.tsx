"use client";

import type { Conversation } from "@/lib/data-layer";
import { FanAvatar } from "./fan-avatar";
import { Badge } from "@/components/ui/badge";
import { cn, formatRelativeTime, truncate } from "@/lib/utils";

interface ConversationListItemProps {
  conversation: Conversation;
  isSelected: boolean;
  onClick: () => void;
}

export function ConversationListItem({
  conversation,
  isSelected,
  onClick,
}: ConversationListItemProps) {
  const { fan, lastMessage } = conversation;

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-start gap-3 rounded-lg px-3 py-3 text-left transition-colors hover:bg-accent",
        isSelected && "bg-accent"
      )}
    >
      <FanAvatar name={fan.name} avatar={fan.avatar} isOnline={fan.isOnline} />
      <div className="flex-1 overflow-hidden">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium">{fan.name}</span>
          {lastMessage && (
            <span className="text-xs text-muted-foreground">
              {formatRelativeTime(lastMessage.sentAt)}
            </span>
          )}
        </div>
        <p className="truncate text-sm text-muted-foreground">
          {lastMessage ? truncate(lastMessage.body, 80) : "No messages yet"}
        </p>
        <div className="mt-1 flex items-center gap-1.5">
          {fan.subscriptionTier !== "Free" && (
            <Badge variant="outline" className="px-1.5 py-0 text-[10px]">
              {fan.subscriptionTier}
            </Badge>
          )}
          {fan.tags.slice(0, 2).map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              className="px-1.5 py-0 text-[10px]"
            >
              {tag}
            </Badge>
          ))}
        </div>
      </div>
    </button>
  );
}
