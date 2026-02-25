import { NextRequest } from "next/server";
import { rawData, type RawData } from "@/lib/data-layer";
import { success, error, withLogging } from "@/lib/api-helpers";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  return withLogging("GET", `/api/conversations/${id}/raw`, async () => {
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

      // Also include referenced_messages if this conversation uses them
      const referencedMessages = data.referenced_messages[id] ?? null;

      return {
        response: success({
          conversation: rawConv,
          referencedMessages,
        }),
        details: "raw data returned",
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
