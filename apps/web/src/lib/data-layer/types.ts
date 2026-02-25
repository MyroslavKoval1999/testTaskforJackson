// ── Normalised types (what the API returns) ─────────────────────────

export interface Fan {
  id: string;
  name: string;
  avatar: string;
  totalSpent: number;
  subscriptionTier: "Free" | "Basic" | "VIP";
  memberSince: string; // ISO 8601
  tags: string[];
  isOnline: boolean;
}

export type Attachment =
  | { type: "tip"; amount: number }
  | { type: "ppv"; price: number; label: string };

export interface Message {
  id: string;
  body: string;
  from: "creator" | "fan";
  sentAt: string; // ISO 8601
  attachments: Attachment[];
}

export interface Conversation {
  id: string;
  fan: Fan;
  lastMessage: Message | null;
  unreadCount: number;
  totalMessages: number;
  status: "active" | "expired";
}

export interface MessageThread {
  conversationId: string;
  fan: Pick<Fan, "id" | "name" | "avatar">;
  messages: Message[];
}

// ── API envelope ────────────────────────────────────────────────────

export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: { count?: number; cached?: boolean };
}

export interface ApiError {
  success: false;
  error: { code: string; message: string };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

// ── Raw types (shape of raw-mock-data.json) ─────────────────────────

export interface RawFan {
  fanId: string;
  Name: string;
  avatar: string | null;
  TotalSpent?: number;
  total_spent?: number;
  subscription_tier: string;
  member_since: string;
  tags?: string[] | null;
  is_online?: boolean;
}

export interface RawMessage {
  msg_id: string;
  body: string;
  from: string;
  sent_at: string | number;
  attachments?: RawAttachment[] | null;
  [key: string]: unknown; // accept any extra/misspelled fields
}

export interface RawAttachment {
  type: string;
  amount?: number;
  price?: number;
  label?: string;
}

export interface RawLastMessage {
  msg_id: string;
  body: string;
  from: string;
  sent_at: string | number;
}

export interface RawConversation {
  conversation_id: string;
  fan_data: RawFan;
  last_message: RawLastMessage | null;
  unread: number;
  total_messages: number;
  Status: string;
  inline_messages?: RawMessage[];
  message_refs?: string[];
}

export interface RawData {
  platform_metadata: unknown;
  creator_account: unknown;
  user_session: unknown;
  raw_conversations: RawConversation[];
  referenced_messages: Record<string, RawMessage[]>;
}
