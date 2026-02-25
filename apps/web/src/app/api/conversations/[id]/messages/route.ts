import { NextRequest, NextResponse } from "next/server";
import {
  rawData,
  normaliseMessage,
  normaliseFan,
  cache,
  type RawData,
  type RawMessage,
  type Message,
} from "@/lib/data-layer";
import { success, error, withLogging } from "@/lib/api-helpers";

// In-memory message store — starts empty per conversation
const messageStore = new Map<string, Message[]>();

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const cacheKey = `messages:${id}`;

  return withLogging("GET", `/api/conversations/${id}/messages`, async () => {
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

      // Check thread cache first
      const cached = cache.get<object>(cacheKey);
      if (cached) {
        return {
          response: success(cached.data, {
            count: (cached.data as { messages: Message[] }).messages.length,
            cached: true,
          }),
          details: `cached: true`,
        };
      }

      const messages = messageStore.get(id) ?? [];
      const fan = normaliseFan(rawConv.fan_data);

      const thread = {
        conversationId: id,
        fan: { id: fan.id, name: fan.name, avatar: fan.avatar },
        messages,
      };

      // Cache the thread separately from conversation list
      cache.set(cacheKey, thread);

      return {
        response: success(thread, {
          count: messages.length,
          cached: false,
        }),
        details: `${messages.length} messages, cached: false`,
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

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  return withLogging("DELETE", `/api/conversations/${id}/messages`, async () => {
    messageStore.delete(id);
    cache.invalidate("conversations");
    cache.invalidate(`messages:${id}`);

    return {
      response: NextResponse.json({ success: true, data: { cleared: id } }),
      details: "messages cleared",
    };
  });
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  return withLogging("POST", `/api/conversations/${id}/messages`, async () => {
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

      // Accept any raw messy format — the normaliser handles missing/bad fields
      const rawMessage: RawMessage = body.raw ?? body;

      // Normalise the raw message through the middleware pipeline
      const normalised = normaliseMessage(rawMessage);

      // Store the normalised message
      if (!messageStore.has(id)) {
        messageStore.set(id, []);
      }
      messageStore.get(id)!.push(normalised);

      // Update conversation metadata
      rawConv.last_message = {
        msg_id: rawMessage.msg_id,
        body: rawMessage.body,
        from: rawMessage.from,
        sent_at: rawMessage.sent_at,
      };
      rawConv.total_messages += 1;

      // Invalidate caches — both conversation list and this thread
      cache.invalidate("conversations");
      cache.invalidate(`messages:${id}`);

      // Only return normalised data — raw messy data never reaches the frontend
      return {
        response: NextResponse.json(
          { success: true, data: normalised },
          { status: 201 }
        ),
        details: "normalised and stored",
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
