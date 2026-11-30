# BoabAI Skills: Claude Code Plugin Marketplace

Small, generic [Claude Code](https://docs.anthropic.com/en/docs/claude-code) plugins from BoabAI.

| Plugin | Description |
|--------|-------------|
| `markdown-to-pdf` | Convert Markdown to a styled PDF (purple theme, syntax highlighting, Mermaid). Optional logo and signature supplied by you. |
| `html-to-pdf` | Convert HTML to PDF with full colour/formatting preservation using Puppeteer and system Chrome. |
| `newsletter-update` | Summarise your Microsoft 365 calendar and email activity (via the `m365` CLI) into a markdown recap. |

## Install

```bash
/plugin marketplace add BoabAI/skills-oss
/plugin install markdown-to-pdf@boabai-skills
```

## Standalone skills

Plain [skills](https://docs.anthropic.com/en/docs/claude-code/skills) in `skills/`. Copy any folder into `~/.claude/skills/`.

| Skill | What it does |
|-------|--------------|
| `elevenlabs-voice-tags` | Audio tags and SSML for ElevenLabs voiceover scripts |
| `grill-me` | Stress-test a plan by interview |
| `mcp-manager` | Install and configure MCP servers |
| `n8n-expert` | n8n workflow automation notes |
| `nanobanana` | Gemini image generation (needs `GEMINI_API_KEY` in the environment) |
| `sembly-mcp` | Use the Sembly MCP server |
| `supabase-azure-auth` | Supabase Auth with Azure AD / Entra ID SSO |
| `word-paste-html` | HTML that pastes cleanly into Word and Outlook |
| `zapier-export` | Export Zapier Zap configurations as JSON |

## Prerequisites

- Node.js 18+ and `puppeteer` (PDF plugins)
- `@pnp/cli-microsoft365` (newsletter-update)

No API keys or environment variables are required. See each plugin's README or SKILL.md for options.

## Licence

MIT, see [LICENSE](LICENSE).
