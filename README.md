# Chatter CRM — Creator Chat Dashboard

A conversation management dashboard for creators and their agencies, built as a vertical slice demonstrating API normalisation, caching, structured logging, and a product-quality chat UI.

## Setup

```bash
# Prerequisites: Node.js 18+, pnpm 9+
pnpm install
pnpm dev
# Open http://localhost:3000
```

The app redirects `/` to `/dashboard` where the chat interface loads.

## Architecture

### Project Structure

```
apps/web/                          → Next.js 16 App Router (frontend + API routes)
  src/
    app/api/                       → API routes (conversations, messages, test)
    components/chat/               → Chat UI components
    hooks/                         → React Query hooks
    lib/
      data-layer/                  → Normalisation logic, types, cache, logger
      api-helpers.ts               → Response envelope helpers
```

The data layer lives inside `src/lib/data-layer/` — co-located with the app for simplicity. It provides pure normalisation functions, an in-memory cache, and structured logging. The frontend never touches raw data directly; all normalisation happens server-side through the API routes.

### API Design Decisions

**Normalisation strategy**: The raw mock data has four different timestamp formats (ISO, Unix seconds, human-readable, date-only), inconsistent field casing (`TotalSpent` vs `total_spent`), nullable fields, and two different message storage patterns (inline vs referenced). All normalisation happens server-side in the data layer — the API returns a consistent, typed envelope.

**Response envelope**: Every endpoint returns `{ success, data, meta }` or `{ success, error }`. This makes client-side error handling predictable. `meta.cached` lets the UI know whether it's seeing fresh or cached data.

**Caching**: In-memory `Map` with 60s TTL. Conversation list and message threads are cached separately. POST/PATCH invalidate relevant cache keys. Simple but effective for a single-process deployment.

**Structured logging**: Every request logs `[timestamp] METHOD /path — status (details, duration)` to stdout. In production this would go through a log aggregator.

### Endpoints

| Method | Path | Purpose |
|--------|------|---------|
| GET | `/api/conversations` | List all, `?status=active\|expired\|all` |
| GET | `/api/conversations/:id/messages` | Message thread, sorted chronologically |
| POST | `/api/conversations/:id/messages` | Send reply, invalidates cache |
| PATCH | `/api/conversations/:id` | Update fan tags |

### Frontend

- **React Query** for server state — handles loading, error, caching, and refetch
- **Conversation list** with search, status filter tabs, unread badges, online indicators
- **Chat detail** with auto-scroll, tip/PPV attachment badges, creator/fan message alignment
- **Keyboard shortcuts**: Arrow keys navigate conversations, Escape deselects
- **shadcn-style components** (hand-rolled, no radix dependency to keep it light)

## Known Limitations / Shortcuts

- **No auth**: All endpoints are public. See "Auth Evolution" below.
- **In-memory data**: POST/PATCH mutations modify the imported JSON object in memory — changes are lost on server restart.
- **No pagination**: The conversation list and message threads return all results. Would add cursor-based pagination for production.
- **No WebSocket**: Messages don't update in real-time. Would add Socket.io or SSE for live updates.
- **No tests**: Prioritised shipping end-to-end over test coverage. The normalisation functions are pure and would be straightforward to unit test.
- **Timestamps**: `formatRelativeTime` uses a simple diff from `Date.now()`. Some displayed times may look odd since the mock data is set in Feb 2026.

## Auth Evolution Path

1. **Phase 1 (current)**: No auth. API routes are open.
2. **Phase 2**: Add Bearer token validation middleware. Generate tokens at login, validate on every API request. Return 401 for missing/invalid tokens.
3. **Phase 3**: Integrate Fanvue OAuth. The API layer becomes a proxy — it exchanges Fanvue OAuth tokens for session tokens, then proxies normalised data from the real Fanvue API. The frontend stays unchanged since it only talks to our own API.
4. **Phase 4**: Add role-based access control. The `user_session` object in the mock data already has `role` and `permissions` — these would map to middleware guards on each endpoint.

## AI Disclosure

This project was built with assistance from Claude (Anthropic). Claude was used for:
- Initial project scaffolding and boilerplate
- Writing normalisation functions based on the data analysis
- Component structure and React Query hook patterns
- README structure

All code was reviewed, understood, and iterated on. The architectural decisions (normalisation strategy, caching approach, component boundaries) were human-directed.
