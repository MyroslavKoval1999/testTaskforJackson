"use client";

import { useEffect, useRef } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useMessages } from "@/hooks/use-messages";
import { MessageBubble } from "./message-bubble";
import { FanAvatar } from "./fan-avatar";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency } from "@/lib/utils";
import type { Conversation } from "@/lib/data-layer";

interface ConversationDetailProps {
  conversationId: string;
  conversation?: Conversation;
  onOpenInspector?: () => void;
}

export function ConversationDetail({
  conversationId,
  conversation,
  onOpenInspector,
}: ConversationDetailProps) {
  const { data: thread, isLoading, error } = useMessages(conversationId);
  const scrollRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();

  async function handleClear() {
    try {
      await fetch(`/api/conversations/${conversationId}/messages`, {
        method: "DELETE",
      });
      queryClient.invalidateQueries({ queryKey: ["messages", conversationId] });
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
      toast.success("Chat cleared");
    } catch {
      toast.error("Failed to clear chat");
    }
  }

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [thread?.messages]);

  if (isLoading) {
    return (
      <div className="flex h-full flex-col">
        <div className="flex items-center gap-3 p-4">
          <Skeleton className="h-10 w-10 rounded-full" />
          <Skeleton className="h-5 w-32" />
        </div>
        <div className="flex-1 space-y-4 p-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className={i % 2 === 0 ? "" : "flex justify-end"}>
              <Skeleton className="h-12 w-60 rounded-2xl" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-full items-center justify-center text-sm text-destructive">
        Failed to load messages
      </div>
    );
  }

  if (!thread) return null;

  const fan = conversation?.fan;

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3">
        <div className="flex items-center gap-3">
          <FanAvatar
            name={thread.fan.name}
            avatar={thread.fan.avatar}
            isOnline={fan?.isOnline}
          />
          <div>
            <h2 className="text-sm font-semibold">{thread.fan.name}</h2>
            <div className="flex items-center gap-2">
              {fan && (
                <>
                  <span className="text-xs text-muted-foreground">
                    {fan.subscriptionTier}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {formatCurrency(fan.totalSpent)} spent
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={handleClear} variant="outline" size="sm">
            Clear
          </Button>
          {onOpenInspector && (
            <Button onClick={onOpenInspector} variant="outline" size="sm">
              Open Inspector
            </Button>
          )}
        </div>
      </div>

      {/* Messages */}
      <ScrollArea ref={scrollRef} className="flex-1 p-4">
        {thread.messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center py-20 text-muted-foreground">
            <p className="text-sm">No messages yet</p>
            <p className="mt-1 text-xs">
              Use the Data Inspector to send raw messages
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {thread.messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
