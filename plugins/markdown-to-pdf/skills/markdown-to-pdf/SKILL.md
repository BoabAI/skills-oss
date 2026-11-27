---
name: markdown-to-pdf
description: Convert Markdown files to styled PDF documents (purple theme, syntax highlighting, Mermaid diagrams) using Puppeteer. Optional logo header and signature block.
tags: [pdf, markdown, conversion, puppeteer, document]
version: 2.1.0
---

# Markdown to PDF

Convert a `.md` file to a styled A4 PDF with `markdown-it`, `highlight.js` and Puppeteer (Chrome).

## Script

`${CLAUDE_PLUGIN_ROOT}/assets/convert-markdown-to-pdf.js`. Use it rather than writing a new converter.

Install dependencies in the project you are converting from:

```bash
npm install puppeteer markdown-it highlight.js
```

## Usage

```bash
NODE_PATH=$(pwd)/node_modules node "${CLAUDE_PLUGIN_ROOT}/assets/convert-markdown-to-pdf.js" <input.md> [output-dir-or-file.pdf] [flags]
```

| Flag | Meaning |
|------|---------|
| `--client "Name"` | Client name used in the auto-generated filename |
| `--date YYYY-MM-DD` | Date used in the filename (default: today) |
| `--title "Text"` | Header banner title (default: the first `# Heading`) |
| `--logo path.png` | Logo for the header (or set `PDF_LOGO_PATH`). No logo, no header. |
| `--signature path.png` | Signature image appended at the end (or set `PDF_SIGNATURE_PATH`) |
| `--signer-name`, `--signer-title` | Text printed under the signature |

With no output path the file is named `YYYY-MM-DD <Title> [Client].pdf` next to the input.

## Notes

- Mermaid code fences render as diagrams (loaded from a CDN, so the machine needs network access).
- A `**Version X**` marker in the markdown is shown in the header.
- On macOS the script uses `/Applications/Google Chrome.app` if present, otherwise Puppeteer's bundled Chromium.
- Always open the generated PDF and check headers, tables near page breaks and code blocks.
