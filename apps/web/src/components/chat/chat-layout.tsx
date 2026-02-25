"use client";

import { useState, useCallback, useEffect } from "react";
import { ConversationList } from "./conversation-list";
import { ConversationDetail } from "./conversation-detail";
import { DataInspector } from "./data-inspector";
import { EmptyState } from "./empty-state";
import { useConversations } from "@/hooks/use-conversations";

export function ChatLayout() {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const { data: conversations } = useConversations();

  const selectedConversation = conversations?.find((c) => c.id === selectedId);

  // Keyboard navigation
  const handleKeyDown = useCallback(
    (e: globalThis.KeyboardEvent) => {
      if (!conversations || conversations.length === 0) return;

      // Don't navigate when typing in an input
      const target = e.target as HTMLElement;
      if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;

      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        const currentIdx = conversations.findIndex((c) => c.id === selectedId);
        let nextIdx: number;
        if (e.key === "ArrowDown") {
          nextIdx =
            currentIdx < conversations.length - 1 ? currentIdx + 1 : 0;
        } else {
          nextIdx =
            currentIdx > 0 ? currentIdx - 1 : conversations.length - 1;
        }
        setSelectedId(conversations[nextIdx].id);
      }

      if (e.key === "Escape") {
        setSelectedId(null);
      }
    },
    [conversations, selectedId],
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="flex h-screen gap-2 p-2">
      {/* Sidebar */}
      <div className="w-[380px] shrink-0 overflow-hidden rounded-xl bg-background shadow-sm">
        <ConversationList selectedId={selectedId} onSelect={setSelectedId} />
      </div>

      {/* Chat Detail */}
      <div className="flex flex-1 flex-col overflow-hidden rounded-xl bg-background shadow-sm">
        {selectedId ? (
          <ConversationDetail
            conversationId={selectedId}
            conversation={selectedConversation}
            onOpenInspector={() => setInspectorOpen(true)}
          />
        ) : (
          <EmptyState />
        )}
      </div>

      {/* Data Inspector Modal */}
      <DataInspector
        conversationId={selectedId}
        open={inspectorOpen}
        onClose={() => setInspectorOpen(false)}
      />
    </div>
  );
}
