import type {
  Conversation,
  Message,
  MessageThread,
  RawConversation,
  RawData,
  RawMessage,
} from "../../types";
import { normaliseFan } from "./fan";
import { normaliseMessage, normaliseMessages } from "./messages";
import { normaliseTimestamp } from "./timestamps";

function normaliseLastMessage(raw: RawConversation["last_message"]): Message | null {
  if (!raw) return null;
  return {
    id: raw.msg_id,
    body: raw.body,
    from: raw.from as Message["from"],
    sentAt: normaliseTimestamp(raw.sent_at),
    attachments: [],
  };
}

export function normaliseConversation(raw: RawConversation): Conversation {
  return {
    id: raw.conversation_id,
    fan: normaliseFan(raw.fan_data),
    lastMessage: normaliseLastMessage(raw.last_message),
    unreadCount: raw.unread,
    totalMessages: raw.total_messages,
    status: raw.Status.toLowerCase() as Conversation["status"],
  };
}

export function normaliseAllConversations(data: RawData): Conversation[] {
  return data.raw_conversations
    .map(normaliseConversation)
    .sort((a, b) => {
      const aTime = a.lastMessage ? new Date(a.lastMessage.sentAt).getTime() : 0;
      const bTime = b.lastMessage ? new Date(b.lastMessage.sentAt).getTime() : 0;
      return bTime - aTime; // most recent first
    });
}

export function getMessageThread(
  data: RawData,
  conversationId: string
): MessageThread | null {
  const rawConv = data.raw_conversations.find(
    (c) => c.conversation_id === conversationId
  );
  if (!rawConv) return null;

  let rawMessages: RawMessage[];

  if (rawConv.inline_messages && rawConv.inline_messages.length > 0) {
    rawMessages = rawConv.inline_messages;
  } else if (rawConv.message_refs && data.referenced_messages[conversationId]) {
    rawMessages = data.referenced_messages[conversationId];
  } else {
    rawMessages = [];
  }

  const fan = normaliseFan(rawConv.fan_data);

  return {
    conversationId,
    fan: { id: fan.id, name: fan.name, avatar: fan.avatar },
    messages: normaliseMessages(rawMessages),
  };
}
