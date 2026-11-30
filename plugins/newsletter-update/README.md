# Newsletter Update

Generate a fortnightly (or custom range) activity newsletter by pulling **your** Microsoft 365 calendar events and email activity via the [m365 CLI](https://pnp.github.io/cli-microsoft365/), and summarising them into a tight markdown report — live projects, consultations, outreach, team, and housekeeping.

Org-agnostic: it detects whoever is logged in at runtime and never hardcodes a tenant, client, or contact.

## When to use

- "newsletter update", "fortnight update", "what have I been doing"
- "summarise my calendar/emails", "weekly recap", "team update"

## Prerequisites

- **m365** — CLI for Microsoft 365 v11+: `npm i -g @pnp/cli-microsoft365` (or `bun add -g @pnp/cli-microsoft365`)
- **jq** — `brew install jq` (macOS) / `apt install jq` (Debian/Ubuntu)
- **Logged in** — `m365 login` (interactive browser / device-code flow; run it yourself)

The skill runs a preflight that checks all three and stops with an actionable message if any are missing — so a fresh install fails clearly instead of erroring mid-run.

## Install (Claude Code)

```bash
/plugin marketplace add BoabAI/skills-oss
/plugin install newsletter-update@boabai-skills
```

## Use

Invoke the skill, optionally with a range or format:

- `last 7 days` / `last 30 days` / `2026-04-16 to 2026-04-30`
- `tight` / `short` — 5-bullet version
- `slack` / `teams` — 3-bullet chat version
- `email` — plain-text, email-ready

## Customising the output (optional)

By default the skill auto-discovers client/project grouping from email domains and repeated subject threads. To give it richer, named context, create a personal file at `~/.claude/newsletter-context.md` (fallback: `./newsletter-context.md`):

```markdown
# Newsletter context
- Acme Health — contact@acme.example, jane@acme.example — referral automation POC
- Globex — integrations@globex.example — API integration partner
- Team (internal @yourdomain) — Alex, Sam, Jordan
- Outreach campaign — outreach@yourdomain "Exploring automation opportunities" sends
```

This file is **personal and git-ignored** — keep client and contact data on your own machine; never commit it.
