---
name: sembly-mcp
description: Connect to and use the Sembly AI MCP server (hosted meeting-notetaker data). Covers adding the server, US/EU region detection, the list_meetings/get_meeting/list_tasks tools, the workspace-wide token scope, and security caveats. Use when connecting Sembly MCP, querying meeting minutes/tasks/decisions, or troubleshooting Sembly auth.
tags: [sembly, mcp, meetings, integration, notetaker]
version: 1.0.0
---

# Sembly AI MCP

Sembly AI is a hosted (remote) MCP server that exposes meeting-notetaker data — meeting metadata, minutes/summaries, tasks, decisions, issues, risks, requirements, and highlights — over `streamable-http`. This skill captures how to connect it and the non-obvious gotchas learned in practice.

## Connection

Add as an **HTTP** MCP server with a Bearer token. Default to **user scope** so it's available in all projects (meeting data isn't project-specific):

```bash
claude mcp add --transport http --scope user SemblyAI https://mcp.sembly.ai/mcp \
  --header "Authorization: Bearer <MCP_TOKEN>"
```

Equivalent JSON (`~/.claude.json` user config, or any MCP client):

```json
"SemblyAI": {
  "type": "streamable-http",
  "url": "https://mcp.sembly.ai/mcp",
  "headers": { "Authorization": "Bearer <MCP_TOKEN>" }
}
```

Tokens are created in the Sembly web app: **Settings (gear) → Automations → MCP Access**. A Workspace Admin must first toggle on "Allow workspace users to use MCP" before anyone can create tokens. Token strings are prefixed `smcp_`.

After adding, the `mcp__SemblyAI__*` tools only load on Claude Code **startup** — restart or `/mcp` reconnect to use them in a live session. Verify with `claude mcp get SemblyAI` (expects `✓ Connected`).

## Region: US vs EU — and how to detect it

Sembly hosts two independent regions. A token belongs to exactly one:

| Region | Endpoint |
|--------|----------|
| 🇺🇸 US | `https://mcp.sembly.ai/mcp` |
| 🇪🇺 EU | `https://mcp-eu.sembly.ai/mcp` |

**Gotcha:** both endpoints accept the MCP `initialize` handshake and return *identical* server info **without validating the token** — so `initialize` can't tell you the region. You must call a real tool. Quick curl probe:

```bash
TOKEN="smcp_..."
CALL='{"jsonrpc":"2.0","id":2,"method":"tools/call","params":{"name":"list_meetings","arguments":{"limit":1}}}'
for URL in https://mcp.sembly.ai/mcp https://mcp-eu.sembly.ai/mcp; do
  echo "== $URL =="
  curl -sS -m 30 -X POST "$URL" \
    -H "Authorization: Bearer $TOKEN" \
    -H "Content-Type: application/json" \
    -H "Accept: application/json, text/event-stream" \
    -d "$CALL" | head -5; echo
done
```

The wrong region returns `Authentication error: Provided authorization token is invalid`; the right one returns meeting data.

## Tools

- `mcp__SemblyAI__list_meetings` — list meetings, newest first. Args: `limit` (default 10, max **200**), `from_date`/`to_date` (`YYYY-MM-DD`), `title` (case-insensitive substring). To get recent N, pass only `limit`. There is no pagination/offset — `limit: 200` is the ceiling per call; narrow with date/title filters for older meetings.
- `mcp__SemblyAI__get_meeting` — full content by `meeting_id` (from `list_meetings`): minutes (typed: GENERIC summary, IMPLEMENTATION_PLANNING, RETROSPECTIVE, etc.), tasks, decisions, issues, risks, requirements, highlights, noteworthy_details. Minutes/summaries are HTML strings.
- `mcp__SemblyAI__list_tasks` — tasks across accessible meetings, with filtering.

No MCP resources or prompts are provided by this server.

## ⚠️ Token scope is workspace-wide (important)

The token is **workspace-scoped, not attendance-scoped**. It reads any meeting "recorded in or shared with" the account — in practice the **entire workspace**, including meetings the token owner never attended. Verified: `get_meeting` returns full minutes + transcript highlights for meetings whose participant list does not include the owner.

Implications:
- Any agent/tool holding the token can read every workspace meeting's full content — including sensitive client calls, candidate interviews, and government/[SEC=OFFICIAL] sessions.
- Treat the token like a **workspace-wide read credential**, not a personal one.
- The token is stored in **plaintext** in `~/.claude.json`. To reduce exposure: keep it user-scoped (not committed to any repo), and remove the server when not actively needed: `claude mcp remove SemblyAI -s user`.
- **Never** print the token value into logs, commits, memory files, or shared skills — use a `<MCP_TOKEN>` placeholder.

## When to use

Reach for Sembly whenever a request touches conversations, meetings, calls, or their tasks/decisions/issues/risks — e.g. "summarise yesterday's client call", "list my open action items from this week's meetings", "what did we decide about X". The server's own guidance: if helpful info might live in past meetings, check here.

## Troubleshooting

| Symptom | Cause / Fix |
|---------|-------------|
| `Authentication error: ...token is invalid` | Wrong region — switch US ↔ EU (see detection above). |
| Tools missing in a live session | Server loads on startup — restart Claude Code or `/mcp` reconnect. |
| `claude mcp get SemblyAI` shows not connected | Token revoked, MCP access toggled off by admin, or wrong URL/region. |
| Helpdesk page won't load via WebFetch | helpdesk.sembly.ai returns HTTP 403 (Cloudflare) to fetchers — read it via a real browser instead. |
| Need older meetings beyond 200 | No offset param — filter with `from_date`/`to_date` or `title`. |

## References

- Helpdesk (browser only, blocks WebFetch): https://helpdesk.sembly.ai/hc/en-us — articles "Activate Sembly MCP", "Configure Sembly MCP Server", "Manage Sembly MCP token".
