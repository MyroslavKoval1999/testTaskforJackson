import { useQuery } from "@tanstack/react-query";
import type { Conversation, ApiSuccess } from "@/lib/data-layer";

export function useConversations(status?: string) {
  return useQuery<Conversation[]>({
    queryKey: ["conversations", status ?? "all"],
    queryFn: async () => {
      const params = status && status !== "all" ? `?status=${status}` : "";
      const res = await fetch(`/api/conversations${params}`);
      const json: ApiSuccess<Conversation[]> = await res.json();
      if (!json.success) throw new Error("Failed to fetch conversations");
      return json.data;
    },
  });
}
