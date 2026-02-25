# Plan: API Test Panel — Raw vs Normalised Data Inspector

## Context
The user wants a built-in demo/test panel on the right side of the chat dashboard that proves the data normalisation works. Two features: (1) show raw vs normalised data side-by-side for the selected conversation, and (2) let users send test payloads with messy data formats and see the clean result.

## Layout Change

Current layout: `[Sidebar 380px] [Chat Detail flex-1]`

New layout: `[Sidebar 380px] [Chat Detail flex-1] [Test Panel ~420px, collapsible]`

- Add a toggle button in the top-right to show/hide the test panel
- When no conversation is selected, the test panel replaces the empty state
- When a conversation IS selected, it appears as a third column on the right

## Component: `DataInspector` (right panel)

Two tabs:

### Tab 1: "Raw vs Normalised"
- When a conversation is selected, show two JSON code blocks side-by-side (or stacked)
- **Left/Top**: Raw data from `raw-mock-data.json` for that conversation (the messy original)
- **Right/Bottom**: Normalised API response for the same conversation
- Highlight the differences: timestamps, field casing, null handling, avatar fallbacks
- Need a new API endpoint: `GET /api/conversations/:id/raw` that returns the raw conversation data

### Tab 2: "Test Payloads"
- Pre-built test scenarios the user can fire with one click:
  1. **Unix timestamp** — send a message with `sent_at: 1739178300`
  2. **Human-readable date** — send with `sent_at: "Feb 18, 2026 10:45 PM"`
  3. **Null avatar fan** — show how Jordan Rivera's null avatar becomes initials URL
  4. **Missing tags** — show how `tags: null` becomes `[]`
  5. **Mixed casing** — show `TotalSpent` vs `total_spent` normalisation
  6. **Referenced messages** — show conv_002's message_refs resolving to full messages
- Each scenario: description, "Run Test" button, shows the raw input and normalised output below
- Uses a new API endpoint: `POST /api/test/normalise` that accepts raw data and returns normalised

## New API Endpoints

### `GET /api/conversations/:id/raw`
- Returns the raw (un-normalised) conversation object from `raw-mock-data.json`
- Used by the "Raw vs Normalised" tab

### `POST /api/test/normalise`
- Accepts a raw conversation or message payload
- Returns the normalised version
- Used by the "Test Payloads" tab to show normalisation in action

## Files to Create
- `apps/web/src/components/chat/data-inspector.tsx` — main test panel with tabs
- `apps/web/src/components/chat/raw-vs-normalised.tsx` — Tab 1 content
- `apps/web/src/components/chat/test-payloads.tsx` — Tab 2 content
- `apps/web/src/components/chat/json-viewer.tsx` — syntax-highlighted JSON display
- `apps/web/src/app/api/conversations/[id]/raw/route.ts` — raw data endpoint
- `apps/web/src/app/api/test/normalise/route.ts` — normalise test endpoint

## Files to Modify
- `apps/web/src/components/chat/chat-layout.tsx` — add third column + toggle button
- `apps/web/src/app/globals.css` — possibly add styles for JSON highlighting

## Verification
1. Select a conversation → test panel shows raw vs normalised JSON
2. Click "Unix timestamp" test → see `1739178300` become `2025-02-10T10:05:00.000Z`
3. Click "Null avatar" test → see `null` become dicebear initials URL
4. Click "Referenced messages" test → see `message_refs` resolve to full message array
5. Toggle panel open/closed
6. Panel works alongside the chat detail view
