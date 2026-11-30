---
name: n8n-expert
description: n8n workflow automation, MCP tools, API updates, webhook integrations. Use when working with n8n workflows, debugging, or VAPI/calendar integrations.
allowed-tools: Read, Write, Edit, Grep, Glob, Bash, mcp__n8n__*
---

# n8n Expert Skill for Claude Code

A comprehensive guide for working with n8n APIs, workflows, and integrations.

## When to Use This Skill

- Updating n8n workflows via MCP tools
- Debugging webhook integrations
- Working with VAPI, Zoom, Calendar integrations
- Handling n8n API errors
- Testing n8n workflows

---

## CRITICAL RULE: Always Read Before Writing

**BEFORE making ANY n8n workflow changes:**
```javascript
// ALWAYS do this first
const current = mcp__n8n__n8n_get_workflow({ id: "workflowId", mode: "full" })

// Then make changes based on current state
// Then update
```

**Why this matters:**
- Workflows may have been modified in the n8n UI
- Node IDs, positions, and webhookIds can change
- Credentials may have been updated
- Missing this step = overwriting user's manual changes

**Enforcement:**
- NEVER call `n8n_update_full_workflow` without first calling `n8n_get_workflow`
- NEVER assume you know the current workflow state from memory
- ALWAYS use the fresh data from `n8n_get_workflow` as your base

---

## MCP Tools Available

**mcp__n8n__** - Workflow automation and management

Core operations:
- `n8n_get_workflow`: Fetch workflow by ID (includes all nodes, connections, settings)
- `n8n_update_full_workflow`: Complete workflow replacement (most reliable)
- `n8n_update_partial_workflow`: Incremental updates with diff operations
- `n8n_create_workflow`: Create new workflow from scratch
- `n8n_validate_workflow`: Check workflow for errors before deployment
- `n8n_list_workflows`: List all workflows with metadata

---

## Workflow Update Approaches

### APPROACH 1: Full Workflow Update (RECOMMENDED)

```javascript
// ALWAYS works reliably - complete replacement
mcp__n8n__n8n_update_full_workflow({
  id: "workflowId",
  name: "Workflow Name",  // REQUIRED!
  nodes: [...],          // ALL nodes
  connections: {...}     // ALL connections
})

// Safe: Overwrites entire workflow
// Clear: No ambiguity about state
// Trade-off: Must provide complete structure
```

### APPROACH 2: Partial Updates (UNRELIABLE - Avoid if possible)

```javascript
// Incremental changes - requires exact syntax
mcp__n8n__n8n_update_partial_workflow({
  id: "workflowId",
  operations: [
    {type: "addNode", node: {...}},
    {type: "updateNode", nodeId: "abc", updates: {name: "new name"}},
    {type: "updateConnection", ...}
  ]
})

// ⚠️ KNOWN ISSUES:
// - updateNode with parameters.jsCode often fails validation
// - "request/body must NOT have additional properties" error common
// - Large code blocks in jsCode may fail silently
// - One bad operation fails entire batch

// Tricky: Must use correct operation types
// Gotcha: updateNode uses 'updates' object, not 'parameters'
```

### APPROACH 3: Local File Edit + Full Upload (MOST RELIABLE for Code Nodes)

When updating JavaScript code in n8n Code nodes:

```javascript
// 1. Get workflow and save to local file
const workflow = mcp__n8n__n8n_get_workflow({ id: "xyz", mode: "full" })
// Write to /tmp/workflow-xyz.json

// 2. Edit the jsCode in the local file using standard Edit tool
// This avoids JSON escaping issues in the MCP API

// 3. Upload the full workflow back
mcp__n8n__n8n_update_full_workflow({
  id: "xyz",
  name: workflow.name,
  nodes: workflow.nodes,  // With edited jsCode
  connections: workflow.connections
})
```

**Why this works better:**
- Avoids double-escaping of JS code in API payloads
- Local file editing preserves exact formatting
- Full workflow update is atomic and reliable

---

## Critical Syntax Rules

### RULE 1: Workflow name is REQUIRED for any update
```javascript
// WRONG - will error
n8n_update_full_workflow({
  id: "xyz",
  nodes: [...]
})

// CORRECT
n8n_update_full_workflow({
  id: "xyz",
  name: "Workflow Name",  // REQUIRED
  nodes: [...]
})
```

### RULE 2: Full node definitions needed
Each node MUST include:
- `id`, `name`, `type`, `typeVersion` (required)
- `position`: [x, y] coordinates
- `parameters`: Node-specific configuration object
- `credentials` (if needed): {credentialType: {id, name}}

### RULE 3: Connections use node names (not IDs) as keys
```javascript
// CORRECT format
connections: {
  "Node Name 1": {
    main: [[{"node": "Node Name 2", "type": "main", "index": 0}]]
  },
  "Node Name 2": {
    main: [[{"node": "Node Name 3", "type": "main", "index": 0}]]
  }
}
```

### RULE 4: Parameter expressions use n8n syntax
```javascript
// Template expressions with {{ }}
subject: "={{ $node[\"Generate Email Template\"].json.subject }}"

// Don't use Node.js template literals
// Don't use $node without quotes around node name
```

---

## Workflow Retrieval Gotchas

### Gotcha 1: Full workflow has extra metadata
When you get a workflow, it includes:
- `shared[]` array: Share permissions
- `tags[]` array: Workflow tags
- `versionId`: Current version
- `meta.templateCredsSetupCompleted`: Template status

Don't need to include these when updating - they regenerate automatically.

### Gotcha 2: Webhook IDs are auto-generated
```javascript
// When you GET a webhook node, it includes webhookId
{
  id: "1",
  name: "Zoom Webhook Trigger",
  type: "n8n-nodes-base.webhook",
  webhookId: "00000000-0000-0000-0000-000000000000"  // Auto-assigned
}

// When updating, include webhookId to keep the same endpoint
// If you omit it, N8N generates a new ID (breaks existing webhooks!)
```

### Gotcha 3: Credentials reference format
```javascript
// CORRECT - use credential ID and name
credentials: {
  "microsoftOutlookOAuth2Api": {
    "id": "YOUR_CREDENTIAL_ID",
    "name": "Microsoft Outlook - you@example.com"
  }
}

// WRONG - just using credential type
// WRONG - missing id object
```

---

## API Restrictions

### "request/body must NOT have additional properties" Error

**What it means:** n8n's API has strict schema validation.

**Common Culprits:**
```javascript
// WRONG - These fields cause errors in updates
{
  "meta": {...},          // Returned in GET, NOT allowed in POST/PUT
  "versionId": "...",     // System field, not for updates
  "createdAt": "...",     // System field, not for updates
  "updatedAt": "...",     // System field, not for updates
}

// CORRECT - Only these fields are allowed in updates
{
  "name": "workflow-name",
  "nodes": [...],
  "connections": {...},
  "settings": {...}
}
```

---

## Variable Usage

**ALWAYS use `$vars.` prefix for n8n Variables (not `$env.`)**

```javascript
// CORRECT - Using n8n Variables
{{ $vars.AZURE_CLIENT_ID }}
{{ $vars.API_KEY }}
{{ $vars.TW_DEBUG_MODE }}

// WRONG - Don't use $env unless it's a system environment variable
{{ $env.AZURE_CLIENT_ID }}  // This won't work with n8n Variables
```

---

## Microsoft Graph API Date Formatting

**Microsoft Graph requires UTC dates with 'Z' suffix (ISO 8601)**

```javascript
// CORRECT - UTC with Z suffix
{{ $now.setZone('utc').toISO().replace('+00:00', 'Z') }}

// WRONG - Local timezone with offset
{{ $now.toISO() }}  // Returns: 2025-10-23T16:25:53+11:00
```

---

## Common Errors and Fixes

| Error | Cause | Fix |
|-------|-------|-----|
| "relation table_name does not exist" | Need to create table in Supabase first | Use SQL: `CREATE TABLE IF NOT EXISTS table_name (...)` |
| "401 Unauthorized" on HTTP POST | Verify API key is correct | Check Authorization header format (Bearer token) |
| "Must have required property 'name'" | Always include `name` parameter | Include name in full workflow updates |
| "Missing required parameter 'updates'" | Wrong syntax for updateNode | Use `{type: "updateNode", nodeId: "x", updates: {...}}` |
| "request/body must NOT have additional properties" | Partial update API is strict | Use full workflow update instead of partial |
| Partial update silently fails for jsCode | Large JS code blocks fail MCP validation | Save workflow to local file, edit there, upload full workflow |
| "The requested webhook is not registered" | Workflow not active | Save workflow in UI; ensure Active toggle is on |
| "Invalid parameter" on dates | Wrong date format | Use UTC format with Z suffix |

---

## Testing Workflow Updates

**ALWAYS validate before applying:**
```javascript
// 1. Get current workflow
const current = mcp__n8n__n8n_get_workflow({ id: "xyz", mode: "full" })

// 2. Make changes to local copy
// 3. Validate structure
const validation = mcp__n8n__n8n_validate_workflow({ id: "xyz" })

// 4. Then update
const updated = mcp__n8n__n8n_update_full_workflow({...})

// 5. Verify result
const verified = mcp__n8n__n8n_get_workflow({ id: "xyz" })
```

---

## N8N + Supabase Integration Pattern

For logging webhooks to external DB:
```javascript
{
  "id": "1.6",
  "name": "Save to Supabase",
  "type": "n8n-nodes-base.httpRequest",
  "typeVersion": 4,
  "parameters": {
    "url": "https://project.supabase.co/rest/v1/table_name",
    "method": "POST",
    "headers": {
      "apiKey": "{{ $vars.SUPABASE_API_KEY }}",
      "Authorization": "Bearer {{ $vars.SUPABASE_API_KEY }}",
      "Prefer": "return=minimal"
    },
    "body": "={{ $node[\"Log Node\"].json }}"
  },
  "continueOnFail": true  // Don't break workflow on logging failure
}
```

---

## Remember

> N8N MCP works best with full workflow replacements. Partial updates are finicky - use them only when adding single nodes. Always include workflow name. Always keep webhookId the same. **Always read current state before updating.** Always test after updating.

---

*Last updated: 2025-12-04*
*For n8n API reference: https://docs.n8n.io/api/overview/*
