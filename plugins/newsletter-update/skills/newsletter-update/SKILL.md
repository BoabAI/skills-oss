---
name: newsletter-update
description: Generate a fortnightly (or custom range) newsletter/activity update by pulling calendar events and email activity from Microsoft 365 via the m365 CLI. Summarises live projects, consultations, outreach, team, and housekeeping into a tight markdown report. Triggers on "newsletter update", "fortnight update", "what have I been doing", "weekly recap", "team update".
allowed-tools: Bash, Read, Write
disable-model-invocation: true
user-invocable: true
---

# Newsletter Update

Generates a personal/team newsletter update by pulling the current user's M365 calendar events and email activity over a date range and summarising into a structured markdown report. Works for any authenticated M365 account — all data is read from `/me/...`.

## Triggers
- "newsletter update", "fortnight update", "what have I been doing"
- "summarise my calendar/emails", "weekly recap", "team update"

## Default range
- Last 14 days ending **now (UTC)**.
- Override via args: e.g. `last 7 days`, `last 30 days`, or explicit `2026-04-16 to 2026-04-30`.

## Prerequisites

- **m365** — CLI for Microsoft 365 v11+. Install: `npm i -g @pnp/cli-microsoft365` (or `bun add -g @pnp/cli-microsoft365`).
- **jq** — used for the login check and JSON compaction. Install: `brew install jq` (macOS) / `apt install jq` (Debian/Ubuntu).

## Preflight (run first — stop here if it fails)

Gate the whole workflow on this. It fails fast with an actionable message instead of erroring deep in data collection:

```bash
command -v m365 >/dev/null || { echo "Missing m365. Install: npm i -g @pnp/cli-microsoft365 (or: bun add -g @pnp/cli-microsoft365)"; exit 1; }
command -v jq   >/dev/null || { echo "Missing jq. Install: brew install jq (or: apt install jq)"; exit 1; }
ME=$(m365 status -o json 2>/dev/null | jq -r '.connectedAs // empty')
[ -n "$ME" ] || { echo "Not logged in to Microsoft 365. Run this yourself (it is interactive): m365 login"; exit 1; }
echo "Ready as: $ME"
```

If the login check fails, **do not attempt `m365 login` yourself** — it opens an interactive browser / device-code flow. Tell the user to run it. In Claude Code they can type `! m365 login` to run it in-session, then re-invoke the skill.

## CRITICAL: Date handling gotcha

The m365 CLI **rejects future end times**. The harness's reported "today" may be ahead of real wall-clock UTC. **Always derive endTime from `date -u`**, never from the system reminder date:

```bash
NOW=$(date -u +"%Y-%m-%dT%H:%M:%SZ")
START=$(date -u -v-14d +"%Y-%m-%dT00:00:00Z")  # macOS BSD date
```

> On Linux/GNU `date`, use `START=$(date -u -d '14 days ago' +"%Y-%m-%dT00:00:00Z")`.

## Data collection (run in parallel)

```bash
# 1. Calendar events (Graph API via m365 request)
m365 request \
  --url "https://graph.microsoft.com/v1.0/me/calendarView?startDateTime=${START}&endDateTime=${NOW}&\$select=subject,start,end,organizer,attendees,bodyPreview,isCancelled&\$top=200&\$orderby=start/dateTime" \
  --method get -o json > /tmp/nl-events.json

# 2. Inbox
m365 outlook message list --folderName inbox \
  --startTime "$START" --endTime "$NOW" -o json > /tmp/nl-inbox.json

# 3. Sent items (often the richer signal — what you drove)
m365 outlook message list --folderName sentitems \
  --startTime "$START" --endTime "$NOW" -o json > /tmp/nl-sent.json
```

## Compaction (keep context small)

Raw responses are large (~1MB each). Always compact with `jq` before reading:

```bash
# Events
jq '[.value[] | {
  subject,
  start: .start.dateTime,
  organizer: .organizer.emailAddress.name,
  attendeeCount: (.attendees | length),
  preview: (.bodyPreview // "" | .[0:120]),
  cancelled: .isCancelled
}] | sort_by(.start)' /tmp/nl-events.json > /tmp/nl-events-summary.json

# Inbox / Sent — one-line-per-message format
jq -r '.[] | "\(.receivedDateTime[0:10]) | \(.from.emailAddress.address) | \(.subject)"' \
  /tmp/nl-inbox.json > /tmp/nl-inbox.txt

jq -r '.[] | "\(.sentDateTime[0:10]) | \([.toRecipients[]?.emailAddress.address] | join(",")) | \(.subject)"' \
  /tmp/nl-sent.json > /tmp/nl-sent.txt
```

Read the compact summaries — never the raw JSON.

## Output structure

Group activity into these buckets (skip empty ones):

1. **🚀 Live projects** — multi-meeting threads, named clients (group recurring subjects)
2. **🤝 New consultations** — "Initial AI consultation" cal events + follow-up sent emails
3. **📣 Outreach & team** — internal collaborations, marketing chats, inbound interest
4. **👥 Team & internal** — onboarding, Teams adds, internal catchups
5. **🔧 Housekeeping** — domain/infra/billing notices that need or got action
6. **Headline** — one-sentence summary at the bottom

### Style rules
- Default length: ~30 lines markdown. Offer 50% reduction on request.
- Use tables for consultation lists (Date | Prospect | Status).
- Group by **project/client**, not chronologically.
- Distinguish **inbound** (received) vs **outbound** (sent) signals — sent items show what you drove.
- Drop noise: PIM digests, Teams "added to team" notifications, OTP/2FA codes, calendar accept/decline acks.
- Filter cancelled events unless they're notable.

## Entity grouping

The skill is org-agnostic. Group activity using two signals, in order:

1. **Optional context file (preferred when present).** If `~/.claude/newsletter-context.md` exists (fallback: `./newsletter-context.md` in the working directory), read it and use its mappings to label clients, projects, and teammates. This file is personal — keep it out of any git repo (it is git-ignored). Example format:

   ```markdown
   # Newsletter context
   - Acme Health — contact@acme.example, jane@acme.example — referral automation POC
   - Globex — integrations@globex.example — API integration partner
   - Team (internal @yourdomain) — Alex, Sam, Jordan
   - Outreach campaign — outreach@yourdomain "Exploring automation opportunities" sends
   ```

2. **Auto-discover (default, no context file).** Derive groupings from the compacted data:
   - Cluster by **sender/recipient email domain** — recurring external domains ≈ active client/project threads.
   - Cluster by repeated **subject threads** — high-frequency subjects ≈ live projects.
   - Senders on your **own domain** (the domain of your `connectedAs` address) ≈ team/internal.
   - Treat one-off external senders with no follow-up as low signal.

## Args supported

- `last N days` / `last N weeks` — adjusts the start date
- `YYYY-MM-DD to YYYY-MM-DD` — explicit range
- `tight` / `short` — produce a 5-bullet version
- `slack` / `teams` — produce a 3-bullet version suitable for chat
- `email` — produce a plain-text email-ready version (no markdown)

## Workflow checklist

1. Run the **Preflight** — confirms m365 + jq are installed and you're logged in; capture `ME` (its domain = your internal domain). Stop with the preflight's message if it fails.
2. Load `~/.claude/newsletter-context.md` if present
3. Derive `START` and `NOW` from real `date -u`
4. Fetch events + inbox + sent in **parallel** (single message, three Bash calls)
5. Compact each via jq
6. Read compact summaries only
7. Group (context file first, else auto-discover), filter noise, draft markdown
8. End with a one-line **Headline**
