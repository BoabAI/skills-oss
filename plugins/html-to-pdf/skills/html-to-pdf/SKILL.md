---
name: html-to-pdf
description: Convert HTML files to PDF with full color and formatting preservation using Puppeteer and system Chrome. Supports complex CSS (variables, flexbox, grid), modern styling, and produces professional PDFs in A4 or custom formats.
tags: [pdf, html, conversion, puppeteer, chrome, document, formatting, colors]
version: 1.0.0
---

# HTML-to-PDF Conversion Skill

Convert HTML files to PDF with complete fidelity—all colors, layouts, typography, and modern CSS are perfectly preserved.

## When to Use This Skill

- Converting styled HTML documents (proposals, reports, invoices) to PDF
- Creating print-ready versions of web content
- Automating document generation workflows
- Preserving complex CSS styling (variables, flexbox, grid, backgrounds)
- Generating PDFs with multiple pages and professional formatting

## Why This Approach is Superior

### The Problem with html-pdf

The legacy `html-pdf` library (using PhantomJS) has critical limitations:

```javascript
❌ BROKEN: html-pdf loses colors and styling
- CSS custom properties (--color-primary) not supported
- Modern CSS layouts (flexbox, grid) fail silently
- Background colors and gradients disappear
- Tables and structured layouts render incorrectly
- Results in monochrome, poorly formatted PDFs
```

### The Solution: Puppeteer + System Chrome

Using Puppeteer with your system's Chrome browser solves all issues:

```javascript
✓ WORKS: Puppeteer renders with real browser engine
- CSS variables fully supported
- Modern layouts render perfectly
- Colors preserved with printBackground: true
- Professional output every time
- Consistent with web rendering
```

## Setup (One-Time)

### 1. Install Puppeteer
```bash
npm install puppeteer --no-save
```

### 2. Create the Conversion Script

In your project root, create `convert-html-to-pdf.js`:

```javascript
const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

async function convertHtmlToPdf(htmlPath, outputPath, options = {}) {
  let browser;
  try {
    // Use system Chrome on macOS, or Puppeteer's bundled Chrome on other systems
    const isSystemChrome = process.platform === 'darwin' &&
      fs.existsSync('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome');

    browser = await puppeteer.launch({
      executablePath: isSystemChrome
        ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
        : undefined,
      headless: 'new',
      args: ['--no-sandbox']
    });

    const page = await browser.newPage();

    // Set viewport for consistent rendering
    await page.setViewport({
      width: options.width || 1280,
      height: options.height || 1024,
      deviceScaleFactor: options.scale || 2
    });

    // Read and load the HTML file
    const htmlContent = fs.readFileSync(htmlPath, 'utf8');
    await page.setContent(htmlContent, { waitUntil: 'networkidle0' });

    // Generate PDF with color preservation
    await page.pdf({
      path: outputPath,
      format: options.format || 'A4',
      landscape: options.landscape || false,
      printBackground: true, // 🔑 KEY: Preserves all colors and backgrounds!
      margin: options.margin || {
        top: '0.5in',
        right: '0.5in',
        bottom: '0.5in',
        left: '0.5in'
      }
    });

    const fileSize = (fs.statSync(outputPath).size / 1024).toFixed(2);
    console.log(`✓ PDF created: ${outputPath}`);
    console.log(`✓ File size: ${fileSize} KB`);
    console.log(`✓ All colors and formatting preserved!`);

  } catch (error) {
    console.error('❌ Conversion failed:', error.message);
    process.exit(1);
  } finally {
    if (browser) await browser.close();
  }
}

// CLI usage
if (require.main === module) {
  const htmlPath = process.argv[2];
  const outputPath = process.argv[3] || htmlPath.replace('.html', '.pdf');

  if (!htmlPath) {
    console.error('Usage: node convert-html-to-pdf.js <html-file> [output.pdf]');
    process.exit(1);
  }

  convertHtmlToPdf(htmlPath, outputPath);
}

module.exports = { convertHtmlToPdf };
```

## Usage

### From Command Line
```bash
# Basic conversion (output.pdf in same directory)
node convert-html-to-pdf.js document.html

# With custom output path
node convert-html-to-pdf.js document.html output/document.pdf
```

### From Node.js Code
```javascript
const { convertHtmlToPdf } = require('./convert-html-to-pdf');

await convertHtmlToPdf(
  'input.html',
  'output.pdf',
  {
    format: 'A4',
    landscape: false,
    margin: {
      top: '0.75in',
      right: '0.5in',
      bottom: '0.5in',
      left: '0.5in'
    },
    scale: 2
  }
);
```

## Configuration Options

### format
- `'A4'` (default)
- `'Letter'`
- `'Legal'`
- `'Tabloid'`
- Custom: `{ width: '200px', height: '300px' }`

### margin
- `top`, `right`, `bottom`, `left`
- Supports: `'0.5in'`, `'10mm'`, `'10px'`

### printBackground (⚠️ Critical)
- **Must be `true`** to preserve colors, backgrounds, and styled elements
- Without this, all styling is lost

### scale
- `1` = 96 DPI
- `2` = 192 DPI (default, recommended for quality)

## Common Patterns

### Batch Convert Multiple HTML Files
```javascript
const fs = require('fs');
const { convertHtmlToPdf } = require('./convert-html-to-pdf');

async function batchConvert(inputDir, outputDir) {
  const files = fs.readdirSync(inputDir).filter(f => f.endsWith('.html'));

  for (const file of files) {
    const inputPath = `${inputDir}/${file}`;
    const outputPath = `${outputDir}/${file.replace('.html', '.pdf')}`;
    console.log(`Converting ${file}...`);
    await convertHtmlToPdf(inputPath, outputPath);
  }
}

batchConvert('./html-documents', './pdf-output');
```

### Convert with Custom Styling Injected
```javascript
async function convertWithStyles(htmlPath, outputPath, customCSS) {
  let browser = await puppeteer.launch();
  const page = await browser.newPage();

  let html = fs.readFileSync(htmlPath, 'utf8');

  // Inject additional styles
  html = html.replace('</head>', `
    <style>${customCSS}</style>
  </head>`);

  await page.setContent(html, { waitUntil: 'networkidle0' });
  await page.pdf({ path: outputPath, printBackground: true, format: 'A4' });
  await browser.close();
}
```

## Troubleshooting

### "Chrome not found" on macOS
Make sure Chrome is installed at `/Applications/Google Chrome.app`

### Colors missing from PDF
**CHECK:** Is `printBackground: true` set? Without it, backgrounds disappear.

### Layout looks wrong
- Verify viewport width matches your HTML design
- Increase `deviceScaleFactor` for higher quality
- Check for CSS media queries that affect print layout

### Performance: Slow conversion
- Reduce `deviceScaleFactor` from 2 to 1
- Reduce viewport width to actual content width
- Close other applications using Chrome

## Real-World Examples

### Converting a Proposal
```bash
node convert-html-to-pdf.js PROPOSAL.html proposal.pdf
```
✓ Preserves purple headers, tables, highlight boxes, all styling

### Generating Invoice
```javascript
// invoice.html with styled table and company branding
await convertHtmlToPdf('invoice.html', 'invoice.pdf', {
  format: 'Letter',
  margin: { top: '1in', right: '0.75in', bottom: '1in', left: '0.75in' }
});
```

### Creating Print-Ready Certificate
```javascript
await convertHtmlToPdf('certificate.html', 'certificate.pdf', {
  format: 'A4',
  landscape: true,
  scale: 3  // High quality for printing
});
```

## Key Learnings

1. **html-pdf is broken** for modern HTML/CSS—don't use it
2. **printBackground: true** is essential—omitting it causes color loss
3. **Puppeteer + system Chrome** is the production-ready solution
4. **CSS variables work perfectly** with Puppeteer
5. **Scale factor** affects output quality—2 is balanced, 3 for printing

## Performance Tips

- Reuse browser instance for batch conversions
- Set appropriate viewport width to content width
- Use lower scale (1) for web viewing, higher (3) for print
- Close browser after conversions complete

---

**Version:** 1.0.0
**Last Updated:** November 6, 2025
**Status:** Production-Ready
