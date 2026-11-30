# MCP Server Manager

Comprehensive skill for managing Model Context Protocol (MCP) servers in Claude Code.

## Triggers
- "add mcp", "install mcp", "setup mcp"
- "enable mcp", "disable mcp", "remove mcp"
- "list mcp", "show mcp", "mcp status"
- "sharepoint mcp", "airtable mcp", "github mcp", etc.

## Configuration Locations

```bash
# Global MCP servers (all projects)
~/.claude.json → .mcpServers

# Project-specific MCP servers
~/.claude.json → .projects["/path/to/project"].mcpServers

# Alternative: Project .mcp.json file
/project/.mcp.json → .mcpServers
```

## MCP Server Catalog

### Data & Storage

| Server | Package | Required Env Vars | Purpose |
|--------|---------|-------------------|---------|
| **Airtable** | `@modelcontextprotocol/server-airtable` | `AIRTABLE_API_KEY` | Database/spreadsheet access |
| **Supabase** | `supabase-mcp` | `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` | PostgreSQL + Auth |
| **PostgreSQL** | `@modelcontextprotocol/server-postgres` | `POSTGRES_CONNECTION_STRING` | Direct PostgreSQL access |
| **SQLite** | `@modelcontextprotocol/server-sqlite` | `SQLITE_DB_PATH` | Local SQLite database |
| **Redis** | `redis-mcp` | `REDIS_URL` | Redis cache/queue |
| **MongoDB** | `mongodb-mcp` | `MONGODB_URI` | MongoDB access |

### Cloud & Microsoft

| Server | Package | Required Env Vars | Purpose |
|--------|---------|-------------------|---------|
| **SharePoint** | `@anthropic/sharepoint-mcp` OR `sharepoint-mcp-server` | `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET`, `SHAREPOINT_SITE_URL` | SharePoint files/lists |
| **Azure** | `@azure/mcp-server` | `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET` | Azure services |
| **OneDrive** | `onedrive-mcp` | `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET` | OneDrive files |

### Cloud & Google

| Server | Package | Required Env Vars | Purpose |
|--------|---------|-------------------|---------|
| **Google Drive** | `@modelcontextprotocol/server-gdrive` | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google Drive files |
| **Google Calendar** | `google-calendar-mcp` | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Calendar access |
| **Gmail** | `gmail-mcp` | `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Email access |

### Cloud & AWS

| Server | Package | Required Env Vars | Purpose |
|--------|---------|-------------------|---------|
| **AWS Amplify** | `@aws-amplify/mcp-server` | `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | Amplify apps |
| **AWS IAM** | `aws-iam-mcp` | `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` | IAM management |
| **AWS S3** | `s3-mcp` | `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `S3_BUCKET` | S3 storage |

### Development Tools

| Server | Package | Required Env Vars | Purpose |
|--------|---------|-------------------|---------|
| **GitHub** | `@modelcontextprotocol/server-github` | `GITHUB_TOKEN` | GitHub repos/issues/PRs |
| **GitLab** | `gitlab-mcp` | `GITLAB_TOKEN` | GitLab repos |
| **Playwright** | `@anthropic/mcp-server-playwright` | None | Browser automation |
| **Puppeteer** | `@anthropic/mcp-server-puppeteer` | None | Browser automation |
| **Docker** | `docker-mcp` | None | Container management |

### Automation & Workflows

| Server | Package | Required Env Vars | Purpose |
|--------|---------|-------------------|---------|
| **n8n** | `enhanced-n8n-mcp-server` or `n8n-mcp` | `N8N_API_KEY`, `N8N_BASE_URL` | n8n workflows |
| **Zapier** | `zapier-mcp` | `ZAPIER_API_KEY` | Zapier zaps |
| **Make** | `make-mcp` | `MAKE_API_KEY` | Make scenarios |

### AI & Voice

| Server | Package | Required Env Vars | Purpose |
|--------|---------|-------------------|---------|
| **VAPI** | `@vapi-ai/mcp-server` | `VAPI_TOKEN` (NOT VAPI_API_KEY!) | Voice AI assistants |
| **VAPI Docs** | `@vapi-ai/mcp-docs-server` | None | VAPI documentation |
| **ElevenLabs** | `elevenlabs-mcp` | `ELEVENLABS_API_KEY` | Text-to-speech |
| **OpenAI** | `openai-mcp` | `OPENAI_API_KEY` | OpenAI APIs |

### Communication

| Server | Package | Required Env Vars | Purpose |
|--------|---------|-------------------|---------|
| **Slack** | `@modelcontextprotocol/server-slack` | `SLACK_BOT_TOKEN` | Slack messaging |
| **Discord** | `discord-mcp` | `DISCORD_BOT_TOKEN` | Discord messaging |
| **Twilio** | `twilio-mcp` | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN` | SMS/Voice |
| **Resend** | `resend-mcp` | `RESEND_API_KEY` | Email sending |

### Productivity

| Server | Package | Required Env Vars | Purpose |
|--------|---------|-------------------|---------|
| **Notion** | `notion-mcp` | `NOTION_API_KEY` | Notion pages/databases |
| **Linear** | `linear-mcp` | `LINEAR_API_KEY` | Issue tracking |
| **Jira** | `jira-mcp` | `JIRA_EMAIL`, `JIRA_API_TOKEN`, `JIRA_BASE_URL` | Issue tracking |
| **JotForm** | Custom Python | `JOTFORM_API_KEY` | Form management |

### Documentation & Research

| Server | Package | Required Env Vars | Purpose |
|--------|---------|-------------------|---------|
| **Context7** | `@upstash/context7-mcp@latest` | None | Library documentation |
| **Task Master** | `task-master-ai` | Various AI API keys | Task management |

---

## Quick Commands

### Add MCP to Global Config
```bash
# Backup first
cp ~/.claude.json ~/.claude.json.backup

# Add server using jq
jq '.mcpServers."server-name" = {
  "command": "npx",
  "args": ["-y", "package-name"],
  "env": {"API_KEY": "value"}
}' ~/.claude.json > ~/.claude.json.tmp && mv ~/.claude.json.tmp ~/.claude.json
```

### Add MCP to Current Project
```bash
PROJECT_PATH=$(pwd)
jq --arg path "$PROJECT_PATH" '.projects[$path].mcpServers."server-name" = {
  "command": "npx",
  "args": ["-y", "package-name"],
  "env": {}
}' ~/.claude.json > ~/.claude.json.tmp && mv ~/.claude.json.tmp ~/.claude.json
```

### Enable/Disable MCP
```bash
# Disable
jq '.mcpServers."server-name".disabled = true' ~/.claude.json > ~/.claude.json.tmp && mv ~/.claude.json.tmp ~/.claude.json

# Enable
jq '.mcpServers."server-name".disabled = false' ~/.claude.json > ~/.claude.json.tmp && mv ~/.claude.json.tmp ~/.claude.json
```

### List All MCPs
```bash
jq '.mcpServers | to_entries[] | {name: .key, disabled: .value.disabled}' ~/.claude.json
```

### Search for MCP Packages
```bash
npm search mcp --json | jq -r '.[].name' | grep -i "keyword"
```

---

## SharePoint MCP Configuration

### Option 1: sekops-ch/sharepoint-mcp-server (Recommended)

```json
{
  "sharepoint": {
    "command": "npx",
    "args": ["-y", "sharepoint-mcp-server"],
    "env": {
      "TENANT_ID": "${AZURE_TENANT_ID}",
      "CLIENT_ID": "${AZURE_CLIENT_ID}",
      "CLIENT_SECRET": "${AZURE_CLIENT_SECRET}",
      "SHAREPOINT_SITE_URL": "${SHAREPOINT_SITE_URL}"
    }
  }
}
```

### Option 2: Sofias-ai/mcp-sharepoint

```json
{
  "sharepoint": {
    "command": "npx",
    "args": ["-y", "@anthropic/mcp-sharepoint"],
    "env": {
      "AZURE_TENANT_ID": "your-tenant-id",
      "AZURE_CLIENT_ID": "your-client-id",
      "AZURE_CLIENT_SECRET": "your-client-secret",
      "SHAREPOINT_URL": "https://yourcompany.sharepoint.com/sites/YourSite"
    }
  }
}
```

---

## Credentials from a central .env

When setting up MCPs, check your own central `.env` (for example `~/org-config/.env`) for credentials:

### Available Credentials (example variable names)
```
# Microsoft/SharePoint
AZURE_TENANT_ID, AZURE_CLIENT_ID, AZURE_CLIENT_SECRET
SHAREPOINT_SITE_URL, SHAREPOINT_DOCUMENT_LIBRARY

# Airtable
AIRTABLE_API_KEY, AIRTABLE_BASE_ID, AIRTABLE_TABLE_NAME

# n8n
N8N_API, N8N_URL

# Supabase
NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE

# VAPI
VAPI_API_KEY (use as VAPI_TOKEN!)

# ElevenLabs
ELEVENLABS_API_KEY

# Resend
RESEND_API_KEY

# Google
GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, GOOGLE_SERVICE_ACCOUNT_EMAIL

# Notion
NOTION_API_KEY

# JotForm
JOTFORM_API_KEY

# Twilio
TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN

# OpenAI/OpenRouter
OPENAI_API_KEY, OPENROUTER_API_KEY
```

---

## Post-Installation Steps

1. **Restart Claude Code** - MCP servers only load on startup
2. **Verify connection**: `claude mcp list` or check for available tools
3. **Add permissions** if needed:
   ```json
   // In ~/.claude/settings.json
   {
     "permissions": {
       "allow": ["mcp__server-name__*"]
     }
   }
   ```

---

## Troubleshooting

### MCP Not Connecting
1. Check package name is correct: `npm view package-name`
2. Test manually: `npx -y package-name`
3. Verify env vars match what package expects (check README)

### Wrong Env Var Names
**Common mistakes:**
- VAPI uses `VAPI_TOKEN` not `VAPI_API_KEY`
- Some packages use `API_KEY`, others use `SERVICE_API_KEY`
- Always check: `npm view package-name readme`

### Permission Denied
Add to `~/.claude/settings.json`:
```json
"mcp__server-name__tool-name"
```
Or use wildcard: `"mcp__server-name__*"`

---

## Resources

- [Official MCP Servers](https://github.com/modelcontextprotocol/servers)
- [Awesome MCP Servers](https://github.com/punkpeye/awesome-mcp-servers)
- [MCP Directory](https://mcp.so)
- [Docker MCP Catalog](https://www.docker.com/blog/top-mcp-servers-2025/)
- [Microsoft MCP Catalog](https://github.com/microsoft/mcp)

---

*Last updated: 2025-12-23*
