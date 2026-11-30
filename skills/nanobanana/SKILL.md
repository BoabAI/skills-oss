---
name: nanobanana
description: Generate and edit images using Gemini's image generation API (Nano Banana). Saves images to Desktop by default.
allowed-tools: Bash, Read, Write, Glob
user-invocable: true
---

# Nano Banana - Gemini Image Generation

Generate images using the Gemini API directly via curl. No MCP server needed.

## Configuration

- **API key**: `GEMINI_API_KEY` from the environment, else from `~/.claude/skills/nanobanana/.env` (gitignored, mode 600). Never print the key or paste it into files, prompts or output.
- **Model**: `gemini-3.1-flash-image` (fast, default) or `gemini-3-pro-image` (high quality)
- **Default output**: `~/Desktop/`

Load the key and model at the start of every Bash call that hits the API:

```bash
if [ -z "$GEMINI_API_KEY" ]; then set -a; . ~/.claude/skills/nanobanana/.env; set +a; fi
MODEL="gemini-3.1-flash-image"
```

Send the key in the `x-goog-api-key` header, not in the URL, so it stays out of logs and process listings.

## Generate

The response holds base64 image data in `candidates[0].content.parts[].inlineData.data`. Generate and save in one pipeline:

```bash
curl -s "https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent" \
  -H "x-goog-api-key: ${GEMINI_API_KEY}" \
  -H "Content-Type: application/json" \
  -d "$(python3 -c 'import json,sys; print(json.dumps({"contents":[{"parts":[{"text":sys.argv[1]}]}],"generationConfig":{"responseModalities":["TEXT","IMAGE"]}}))' "$PROMPT")" \
| python3 -c "
import sys, json, base64
data = json.load(sys.stdin)
if 'error' in data:
    sys.exit('API error: ' + data['error'].get('message', ''))
for part in data['candidates'][0]['content']['parts']:
    if 'inlineData' in part:
        open(sys.argv[1], 'wb').write(base64.b64decode(part['inlineData']['data']))
        print('Image saved to', sys.argv[1])
        break
else:
    sys.exit('No image in response - the prompt may have been blocked')
" "$OUTPUT_PATH"
```

Name the file from the prompt: `~/Desktop/nanobanana-{short-description}-{timestamp}.png`. Then show it to the user with the Read tool.

## Edit an existing image

Send the source image and the instruction together:

```bash
IMG_B64=$(base64 -i /path/to/source.png)
curl -s "https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent" \
  -H "x-goog-api-key: ${GEMINI_API_KEY}" \
  -H "Content-Type: application/json" \
  -d "{
    \"contents\": [{\"parts\": [
      {\"inlineData\": {\"mimeType\": \"image/png\", \"data\": \"${IMG_B64}\"}},
      {\"text\": \"EDIT_INSTRUCTION\"}
    ]}],
    \"generationConfig\": {\"responseModalities\": [\"TEXT\", \"IMAGE\"]}
  }"
```

## Model Selection

| Model | Speed | Quality | Best for |
|-------|-------|---------|----------|
| `gemini-3.1-flash-image` | Fast | Good | Default: drafts and iterations |
| `gemini-2.5-flash-image` | Fast | Good | Fallback if 3.1 is unavailable |
| `gemini-3-pro-image` | Slower | Best | Final, polished images |

Use the default unless the user asks for higher quality. To see what the key can reach: `GET /v1beta/models` with the same header.

## Errors

- 404: model not available - list models and pick another image model.
- 429: rate limited - wait a few seconds and retry.
- 400/403 "API key not valid": the key was rotated or revoked - ask the user to put the new key in the `.env` file.

## ARGUMENTS

If the user provides arguments after invoking this skill, treat them as the image prompt and generate immediately without asking.
