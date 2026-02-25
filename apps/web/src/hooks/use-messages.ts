import { useQuery } from "@tanstack/react-query";
import type { MessageThread, ApiSuccess } from "@/lib/data-layer";

export function useMessages(conversationId: string | null) {
  return useQuery<MessageThread>({
    queryKey: ["messages", conversationId],
    queryFn: async () => {
      const res = await fetch(
        `/api/conversations/${conversationId}/messages`
      );
      const json: ApiSuccess<MessageThread> = await res.json();
      if (!json.success) throw new Error("Failed to fetch messages");
      return json.data;
    },
    enabled: !!conversationId,
  });
}
