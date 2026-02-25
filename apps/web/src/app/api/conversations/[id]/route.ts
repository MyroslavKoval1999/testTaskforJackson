import { NextRequest } from "next/server";
import {
  rawData,
  normaliseConversation,
  cache,
  type RawData,
  type Conversation,
} from "@/lib/data-layer";
import { success, error, withLogging } from "@/lib/api-helpers";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  return withLogging("PATCH", `/api/conversations/${id}`, async () => {
    try {
      const data = rawData as RawData;
      const rawConv = data.raw_conversations.find(
        (c) => c.conversation_id === id
      );

      if (!rawConv) {
        return {
          response: error("NOT_FOUND", `Conversation ${id} not found`, 404),
          details: "not found",
        };
      }

      const body = await request.json();

      if (body.tags && Array.isArray(body.tags)) {
        rawConv.fan_data.tags = body.tags;
      }

      cache.invalidate("conversations");

      const conv = normaliseConversation(rawConv);

      return {
        response: success({
          id: conv.id,
          fan: { id: conv.fan.id, name: conv.fan.name, tags: conv.fan.tags },
        }),
        details: "tags updated",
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
