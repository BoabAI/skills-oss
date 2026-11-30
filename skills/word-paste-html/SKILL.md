---
name: word-paste-html
description: Produce rich-text HTML that pastes cleanly into Microsoft Word and Outlook Web while keeping bold, italics, headings, bullet/numbered lists, tables, and links. Use whenever the user asks to draft an email, letter, or document they will paste into Word or Outlook, or asks for "paste into Word/Outlook" formatting. Markdown and plain text lose formatting on paste; rendered HTML does not.
tags: [word, outlook, email, html, formatting, copy-paste, rich-text]
version: 1.0.0
---

# Word / Outlook Paste HTML Skill

Generate a self-contained HTML file that, when opened in a browser, can be copied and pasted into Microsoft Word or Outlook Web with all formatting preserved. Pasting Markdown or plain text into Word/Outlook strips bold, lists, and tables — pasting *rendered* HTML keeps them.

## When to Use This Skill

- The user asks to draft an email, letter, proposal, or document they will **paste into Outlook / Outlook Web / Word**.
- The user says "give me something I can paste into Word and keep the bold/formatting".
- You have an existing Markdown file (e.g. a doc you just wrote) and the user wants a Word/Outlook-ready version.

Do **not** use for: files destined for PDF (use the `markdown-to-pdf` skill), or content staying inside the terminal/chat.

## Two Modes

### Mode A — Bespoke content (most common)
When you are drafting the content yourself (an email reply, a summary), author the HTML directly from the template in `assets/paste-template.html`. Fill in the body, then open the file in the browser:

```bash
open "<path-to>/draft.html"
```

### Mode B — Existing Markdown file
When a `.md` already exists and the user wants a paste version, run the helper script:

```bash
NODE_PATH=$(pwd)/node_modules node ~/.claude/skills/word-paste-html/scripts/md-to-paste-html.js "input.md" "output.html"
```

The script renders the Markdown with `markdown-it`, wraps it in the Word-friendly template, writes the HTML, and opens it. `NODE_PATH` points at a project's `node_modules` because the script lives outside the project (same pattern as the `markdown-to-pdf` skill). If `markdown-it` isn't installed, run `bun add markdown-it` in the project first.

## The Copy/Paste Workflow (tell the user this)

1. The file opens in the default browser.
2. Click **"Copy formatted text"** — this copies the message region as rich HTML (best in Chrome/Edge).
3. Paste into the Word document or Outlook Web message body. Bold, lists, tables, and links carry over.
4. If the button is blocked (some browsers restrict clipboard access on `file://`), manually drag-select the dashed box, Copy (⌘C), and paste.

## Word / Outlook Formatting Rules (the important part)

These are the gotchas that make HTML paste cleanly vs. break:

- **Use point sizes, not pixels.** Word interprets `font-size` in `pt` reliably; `px` can render oddly. Body `11pt`, h1 `16pt`, h2 `13pt`, h3 `11.5pt`.
- **Office-native font stack:** `Aptos, Calibri, "Segoe UI", Arial, sans-serif`. Avoid web-only fonts — Word substitutes them unpredictably.
- **Semantic tags only:** `<strong>`, `<em>`, `<h1>`–`<h3>`, `<ul>`/`<ol>`/`<li>`, `<table>`, `<a href>`. These map to Word's own styles.
- **No flexbox, grid, or `position`.** Word ignores them and the layout collapses. Use normal block flow; use `<table>` for any columnar/side-by-side layout.
- **Tables:** `border-collapse: collapse` plus `border`, `padding`, and `background` on cells — Word respects all of these.
- **Headings vs. bold:** `<h1>`/`<h2>` become Word *Heading styles* (good for documents). For an email where you just want emphasis, use `<p><strong>…</strong></p>` instead so it doesn't inject heading styles.
- **Keep the copy region separate from instructions.** Put usage notes and (for email) the To/Cc/Subject in a `.note` block **outside** the `.copy-region`, so they never end up in the pasted content.

## Email-Specific Guidance

- **Exclude To / Cc / Subject from the copy region.** List them in the `.note` block for reference — they go into Outlook's own fields, not the body.
- **Signature de-duplication.** If the user's Outlook auto-appends a signature, either omit the signature block or tell the user to delete the pasted one. Don't invent booking/links you don't have — leave them as plain text for the user to re-link.
- **Match the sender's voice** if replying to a thread (concise, professional unless told otherwise).

## Files

- `assets/paste-template.html` — the reusable skeleton (Word-friendly CSS + copy button + copy region). Copy this and fill in the body for Mode A.
- `scripts/md-to-paste-html.js` — Markdown file → paste HTML (Mode B).
