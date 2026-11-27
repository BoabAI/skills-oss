# markdown-to-pdf

Claude Code plugin that converts Markdown to a styled PDF (purple theme, syntax-highlighted code, Mermaid diagrams) using Puppeteer.

```bash
/plugin install markdown-to-pdf@boabai-skills
npm install puppeteer markdown-it highlight.js
NODE_PATH=$(pwd)/node_modules node assets/convert-markdown-to-pdf.js doc.md out/ --client "Acme" --logo logo.png
```

Logo and signature images are optional and supplied by you (`--logo`, `--signature`, or the `PDF_LOGO_PATH` / `PDF_SIGNATURE_PATH` env vars). See `skills/markdown-to-pdf/SKILL.md` for all flags.

Licence: MIT.
