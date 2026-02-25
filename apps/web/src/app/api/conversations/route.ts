import { NextRequest } from "next/server";
import {
  rawData,
  normaliseAllConversations,
  cache,
  type RawData,
  type Conversation,
} from "@/lib/data-layer";
import { success, error, withLogging } from "@/lib/api-helpers";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const status = searchParams.get("status")?.toLowerCase();
  const cacheKey = `conversations:${status ?? "all"}`;

  return withLogging("GET", "/api/conversations", async () => {
    try {
      const cached = cache.get<Conversation[]>(cacheKey);
      if (cached) {
        return {
          response: success(cached.data, { count: cached.data.length, cached: true }),
          details: `${cached.data.length} results, cached: true`,
        };
      }

      let conversations = normaliseAllConversations(rawData as RawData);

      if (status && status !== "all") {
        conversations = conversations.filter((c) => c.status === status);
      }

      // Limit to 3 conversations for demo
      conversations = conversations.slice(0, 3);

      cache.set(cacheKey, conversations);

      return {
        response: success(conversations, { count: conversations.length, cached: false }),
        details: `${conversations.length} results, cached: false`,
      };
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      return {
        response: error("INTERNAL_ERROR", msg, 500),
        details: msg,
      };
    }
  });
}
