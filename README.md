# BoabAI Skills: Claude Code Plugin Marketplace

Small, generic [Claude Code](https://docs.anthropic.com/en/docs/claude-code) plugins from BoabAI.

| Plugin | Description |
|--------|-------------|
| `markdown-to-pdf` | Convert Markdown to a styled PDF (purple theme, syntax highlighting, Mermaid). Optional logo and signature supplied by you. |
| `html-to-pdf` | Convert HTML to PDF with full colour/formatting preservation using Puppeteer and system Chrome. |
| `newsletter-update` | Summarise your Microsoft 365 calendar and email activity (via the `m365` CLI) into a markdown recap. |

## Install

```bash
/plugin marketplace add BoabAI/skills
/plugin install markdown-to-pdf@boabai-skills
```

## Prerequisites

- Node.js 18+ and `puppeteer` (PDF plugins)
- `@pnp/cli-microsoft365` (newsletter-update)

No API keys or environment variables are required. See each plugin's README or SKILL.md for options.

## Licence

MIT, see [LICENSE](LICENSE).
