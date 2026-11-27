const puppeteer = require('puppeteer');
const MarkdownIt = require('markdown-it');
const hljs = require('highlight.js');
const fs = require('fs');
const path = require('path');

// Configure markdown-it with syntax highlighting and Mermaid support
let mermaidBlockCount = 0;
const md = new MarkdownIt({
  html: true,
  linkify: true,
  typographer: true,
  highlight: function (str, lang) {
    // Render Mermaid diagrams as divs (not code blocks)
    if (lang === 'mermaid') {
      mermaidBlockCount++;
      // Convert \n to <br/> for proper line breaks (htmlLabels: true needs <br/>, not \n)
      const processed = str.replace(/\\n/g, '<br/>');
      return `<div class="mermaid">${processed}</div>`;
    }
    if (lang && hljs.getLanguage(lang)) {
      try {
        return '<pre class="hljs"><code>' +
               hljs.highlight(str, { language: lang, ignoreIllegals: true }).value +
               '</code></pre>';
      } catch (__) {}
    }
    return '<pre class="hljs"><code>' + md.utils.escapeHtml(str) + '</code></pre>';
  }
});

// Extract metadata from markdown
function extractMetadata(content, cliOptions = {}) {
  const titleMatch = content.match(/^#\s+(.+?)$/m);
  const versionMatch = content.match(/\*\*Version\s+(.+?)\*\*/);

  // CLI options take priority, then try to extract from markdown
  let clientName = cliOptions.clientName || '';
  if (!clientName) {
    // Try multiple patterns for client name
    const patterns = [
      /\|\s*\*\*Prepared For\*\*\s*\|\s*([^\n<|]+)/,      // | **Prepared For** | Name |
      /\|\s*\*\*Client\*\*\s*\|\s*([^\n<|]+)/,            // | **Client** | Name |
      /\|\s*\*\*Company\*\*\s*\|\s*([^\n<|]+)/,           // | **Company** | Name |
      /Prepared [Ff]or:?\s*\*?\*?([A-Z][a-zA-Z\s']+)/,    // Prepared for: Name or **Name**
    ];
    for (const pattern of patterns) {
      const match = content.match(pattern);
      if (match) {
        clientName = match[1].trim().replace(/\*+/g, '');
        break;
      }
    }
  }

  // Extract date - CLI option takes priority, then markdown, then today's date
  let dateStr = cliOptions.date || '';
  if (!dateStr) {
    const datePatterns = [
      /\|\s*\*\*Documentation Date\*\*\s*\|\s*([^\n|]+)/,
      /\|\s*\*\*Date\*\*\s*\|\s*([^\n|]+)/,
      /Document Version:.*\|\s*(\w+\s+\d{4})/,            // Document Version: 1.0 | December 2025
    ];

    for (const pattern of datePatterns) {
      const match = content.match(pattern);
      if (match) {
        const dateText = match[1].trim();
        // Try "November 6, 2025" format
        const fullMatch = dateText.match(/(\w+)\s+(\d+),\s+(\d{4})/);
        if (fullMatch) {
          const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
          const monthIndex = months.indexOf(fullMatch[1]);
          if (monthIndex !== -1) {
            dateStr = `${fullMatch[3]}-${(monthIndex + 1).toString().padStart(2, '0')}-${fullMatch[2].padStart(2, '0')}`;
            break;
          }
        }
        // Try "December 2025" format (use 15th as default day)
        const monthYearMatch = dateText.match(/(\w+)\s+(\d{4})/);
        if (monthYearMatch) {
          const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
          const monthIndex = months.indexOf(monthYearMatch[1]);
          if (monthIndex !== -1) {
            dateStr = `${monthYearMatch[2]}-${(monthIndex + 1).toString().padStart(2, '0')}-15`;
            break;
          }
        }
      }
    }

    // Default to today's date if nothing found
    if (!dateStr) {
      const today = new Date();
      dateStr = today.toISOString().split('T')[0];
    }
  }

  return {
    title: titleMatch ? titleMatch[1].trim() : 'Document',
    version: versionMatch ? versionMatch[1].trim() : '',
    clientName: clientName,
    dateStr: dateStr
  };
}

// Build PDF filename in format: YYYY-MM-DD <Document Title> ClientName.pdf
function buildPdfFilename(metadata, outputDir) {
  let filename = '';

  if (metadata.dateStr) {
    filename += metadata.dateStr + ' ';
  }

  filename += (metadata.title || 'Document').replace(/[\\/:*?"<>|]/g, '');

  if (metadata.clientName) {
    filename += ' ' + metadata.clientName;
  }

  filename += '.pdf';

  return path.join(outputDir, filename);
}

// Branded CSS styling (purple theme)
const BRAND_CSS = `
  html {
    background: #e5e7eb;
    margin: 0;
    padding: 0;
  }

  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
    line-height: 1.5;
    color: #333333;
    background: white;
    padding: 50px 35px;
    max-width: 750px;
    margin: 0 auto;
    font-size: 11pt;
    position: relative;
  }

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    margin-bottom: 2em;
    padding-bottom: 1.5em;
    border-bottom: 1px solid #d1d5db;
    gap: 2em;
  }

  .logo-section {
    flex-shrink: 0;
    background: white !important;
    padding: 8px 12px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    color-adjust: exact !important;
  }

  .logo-section img {
    height: 60px;
    width: auto;
    margin: 0;
    display: block;
    background-color: white !important;
    -webkit-print-color-adjust: exact !important;
    print-color-adjust: exact !important;
    color-adjust: exact !important;
  }

  .header-info {
    flex-grow: 1;
    text-align: right;
  }

  .header-title {
    font-size: 12pt;
    font-weight: 700;
    color: #111827;
    margin-bottom: 0.3em;
  }

  .header-version {
    font-size: 10pt;
    color: #666666;
    font-weight: 500;
  }

  /* Brand colour: Purple #7C3AED */
  h1 {
    font-size: 13pt;
    margin: 0.8em 0 0.3em 0;
    color: white;
    background: #7C3AED;
    padding: 0.5em 0.8em;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  h2 {
    font-size: 12pt;
    margin: 1em 0 0.5em 0;
    color: white;
    background: #7C3AED;
    padding: 0.5em 0.8em;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.5px;
  }

  h3 {
    font-size: 11pt;
    margin: 0.8em 0 0.4em 0;
    color: #7C3AED;
    font-weight: 700;
  }

  h4, h5, h6 {
    font-size: 11pt;
    margin: 0.6em 0 0.3em 0;
    color: #7C3AED;
    font-weight: 700;
  }

  p {
    margin: 0.8em 0;
    text-align: left;
    line-height: 1.5;
  }

  ul, ol {
    margin: 0.8em 0 0.8em 2em;
  }

  li {
    margin: 0.3em 0;
    line-height: 1.5;
  }

  code {
    background: #f3f4f6;
    border: 1px solid #e5e7eb;
    border-radius: 3px;
    padding: 0.2em 0.4em;
    font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
    font-size: 10pt;
    color: #7C3AED;
  }

  pre {
    background: #1f2937;
    color: #f3f4f6;
    padding: 0.8em;
    border-radius: 3px;
    overflow-x: auto;
    margin: 0.8em 0;
    line-height: 1.4;
    font-size: 9pt;
  }

  pre code {
    background: transparent;
    border: none;
    padding: 0;
    color: inherit;
    font-size: 9pt;
  }

  .hljs {
    background: transparent !important;
    padding: 0 !important;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    margin: 0.8em 0;
    border: 1px solid #d1d5db;
    font-size: 11pt;
    table-layout: fixed;
  }

  th {
    background: #7C3AED;
    color: white;
    padding: 0.5em 0.6em;
    text-align: left;
    font-weight: 700;
    border: 1px solid #6d28d9;
    font-size: 11pt;
  }

  td {
    padding: 0.5em 0.6em;
    border: 1px solid #d1d5db;
    font-size: 11pt;
  }

  /* Equal column widths for 2-column tables */
  td:first-child {
    width: 30%;
  }

  td:last-child {
    width: 70%;
  }

  tr:nth-child(even) {
    background: #f9fafb;
  }

  blockquote {
    border-left: 4px solid #7C3AED;
    padding-left: 0.8em;
    margin: 0.8em 0;
    color: #666666;
    font-style: italic;
    font-size: 11pt;
  }

  a {
    color: #7C3AED;
    text-decoration: none;
  }

  a:hover {
    text-decoration: underline;
  }

  img {
    max-width: 100%;
    height: auto;
    margin: 0.8em 0;
  }

  hr {
    border: none;
    border-top: 1px solid #e5e7eb;
    margin: 1.5em 0;
  }

  strong {
    font-weight: 700;
    color: #111827;
  }

  em {
    font-style: italic;
  }

  /* Mermaid diagram styling */
  .mermaid {
    text-align: center;
    margin: 1.2em 0;
    padding: 0.8em 0.5em;
    background: #faf5ff;
    border: 1px solid #e9d5ff;
    border-radius: 6px;
    overflow: visible;
  }

  .mermaid img {
    max-width: 100%;
    height: auto;
    display: block;
    margin: 0 auto;
  }

  /* Signature section styling */
  .signature-section {
    margin-top: 3em;
    padding-top: 2em;
    border-top: 1px solid #e5e7eb;
  }

  .signature-block {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5em;
  }

  .signature-image {
    max-height: 80px;
    width: auto;
    margin: 0.5em 0;
  }

  .signature-name {
    font-weight: 700;
    color: #111827;
    font-size: 11pt;
    margin: 0;
  }

  .signature-title {
    color: #666666;
    font-size: 10pt;
    margin: 0;
  }

  /* Signature images in tables */
  td img {
    max-height: 60px;
    width: auto;
    margin: 0;
  }

  @media print {
    html {
      background: white;
    }

    body {
      padding: 50px 35px;
      max-width: 750px;
      margin: 0 auto;
    }

    .logo-section {
      background: white !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }

    .logo-section img {
      background-color: white !important;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
      color-adjust: exact !important;
    }

    .signature-section {
      page-break-inside: avoid;
    }

    h1, h2, h3 {
      page-break-after: avoid;
    }

    pre, code {
      page-break-inside: avoid;
    }

    table {
      page-break-inside: avoid;
    }
  }
`;

async function convertMarkdownToPdf(mdPath, outputPath, options = {}) {
  let browser;
  try {
    if (!fs.existsSync(mdPath)) {
      throw new Error(`Markdown file not found: ${mdPath}`);
    }

    const markdownContent = fs.readFileSync(mdPath, 'utf8');
    const metadata = extractMetadata(markdownContent, {
      clientName: options.clientName,
      date: options.date
    });
    
    // If outputPath is not provided or is a directory, generate filename
    let finalOutputPath = outputPath;
    if (!outputPath || outputPath.endsWith('/')) {
      const outputDir = outputPath || path.dirname(mdPath);
      finalOutputPath = buildPdfFilename(metadata, outputDir);
    }
    
    let htmlContent = md.render(markdownContent);

    // Reset mermaid block counter for this conversion
    mermaidBlockCount = 0;

    // Convert local image paths to base64 data URIs
    // Use separate regexes for double and single quoted src to handle apostrophes in filenames
    const imgRegexDouble = /<img[^>]+src="([^"]+)"/g;
    const imgRegexSingle = /<img[^>]+src='([^']+)'/g;

    const processImages = (regex) => {
      let match;
      while ((match = regex.exec(htmlContent)) !== null) {
        const imgPath = match[1];
        // Check if it's a local file path (not a URL or data URI)
        if (imgPath.startsWith('/') && !imgPath.startsWith('//') && !imgPath.startsWith('data:')) {
          if (fs.existsSync(imgPath)) {
            const imgBuffer = fs.readFileSync(imgPath);
            const ext = path.extname(imgPath).toLowerCase();
            const mimeType = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : 'image/png';
            const imgBase64 = `data:${mimeType};base64,${imgBuffer.toString('base64')}`;
            htmlContent = htmlContent.replace(imgPath, imgBase64);
            console.log(`✓ Embedded image: ${path.basename(imgPath)}`);
          } else {
            console.warn(`⚠ Image not found: ${imgPath}`);
          }
        }
      }
    };

    processImages(imgRegexDouble);
    processImages(imgRegexSingle);

    // Find logo - check multiple locations with possible filenames
    // Logo is optional: pass --logo <png> or set PDF_LOGO_PATH
    const logoPath = options.logoPath || process.env.PDF_LOGO_PATH;

    // Convert logo to base64 if found
    let logoBase64 = '';
    if (logoPath && fs.existsSync(logoPath)) {
      const logoBuffer = fs.readFileSync(logoPath);
      logoBase64 = logoBuffer.toString('base64');
      logoBase64 = `data:image/png;base64,${logoBase64}`;
    }

    // Find signature image - check multiple locations
    // Signature is optional: pass --signature <img> or set PDF_SIGNATURE_PATH
    const signaturePath = options.signaturePath || process.env.PDF_SIGNATURE_PATH;

    // Convert signature to base64 if found
    let signatureBase64 = '';
    if (signaturePath && fs.existsSync(signaturePath)) {
      const signatureBuffer = fs.readFileSync(signaturePath);
      const ext = path.extname(signaturePath).toLowerCase();
      const mimeType = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : 'image/png';
      signatureBase64 = signatureBuffer.toString('base64');
      signatureBase64 = `data:${mimeType};base64,${signatureBase64}`;
    }

    const headerHtml = logoBase64
      ? `<div class="page-header">
           <div class="logo-section"><img src="${logoBase64}" alt="Logo"></div>
           <div class="header-info">
             <div class="header-title">${options.title || metadata.title}</div>
             <div class="header-version">${metadata.version}</div>
           </div>
         </div>`
      : '';

    // Check if markdown already contains an embedded signature image (case-insensitive)
    const hasEmbeddedSignature = markdownContent.toLowerCase().includes('signature') &&
      (markdownContent.includes('![') || markdownContent.toLowerCase().includes('<img'));

    // Build signature section HTML only if no embedded signature exists
    const signatureHtml = (signatureBase64 && !hasEmbeddedSignature)
      ? `<div class="signature-section">
           <div class="signature-block">
             <img src="${signatureBase64}" alt="Signature" class="signature-image">
             <p class="signature-name">${options.signerName || ''}</p>
             <p class="signature-title">${options.signerTitle || ''}</p>
           </div>
         </div>`
      : '';

    // Count mermaid blocks in the rendered HTML
    const mermaidDivCount = (htmlContent.match(/<div class="mermaid">/g) || []).length;
    const hasMermaid = mermaidDivCount > 0;

    // Mermaid CDN script (only included if mermaid blocks exist)
    const mermaidScript = hasMermaid
      ? `<script src="https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.min.js"></script>
         <script>
           mermaid.initialize({
             startOnLoad: true,
             theme: 'base',
             themeVariables: {
               primaryColor: '#ede9fe',
               primaryTextColor: '#1f2937',
               primaryBorderColor: '#7C3AED',
               lineColor: '#7C3AED',
               secondaryColor: '#faf5ff',
               tertiaryColor: '#f5f3ff',
               fontFamily: '-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif',
               fontSize: '11px',
               nodeBorder: '#7C3AED',
               mainBkg: '#ede9fe',
               clusterBkg: '#faf5ff'
             },
             flowchart: {
               htmlLabels: true,
               curve: 'basis',
               padding: 10,
               nodeSpacing: 30,
               rankSpacing: 30,
               useMaxWidth: true,
               wrappingWidth: 200
             },
             securityLevel: 'loose'
           });
         </script>`
      : '';

    const fullHtml = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>${path.basename(mdPath, '.md')}</title>
        <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.8.0/styles/atom-one-dark.min.css">
        <style>
          ${BRAND_CSS}
        </style>
      </head>
      <body>
        ${headerHtml}
        ${htmlContent}
        ${signatureHtml}
        ${mermaidScript}
      </body>
      </html>
    `;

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

    await page.setViewport({
      width: options.width || 1280,
      height: options.height || 1024,
      deviceScaleFactor: options.scale || 2
    });

    await page.setContent(fullHtml, { waitUntil: 'networkidle0' });

    // Wait for Mermaid diagrams to render (if any exist)
    if (hasMermaid) {
      try {
        await page.waitForFunction(() => {
          const mermaidDivs = document.querySelectorAll('.mermaid');
          return Array.from(mermaidDivs).every(div => div.querySelector('svg'));
        }, { timeout: 30000 });

        // Post-render: convert SVG to sliced PNG images for reliable PDF page-breaking.
        // Both SVG and single large images are treated as atomic (unbreakable) in
        // Puppeteer PDF rendering, causing blank pages when taller than one page.
        // Solution: slice the diagram into page-sized chunks, each as a separate <img>.
        const mermaidElements = await page.$$('.mermaid svg');
        for (let i = 0; i < mermaidElements.length; i++) {
          const svgHandle = mermaidElements[i];
          // Screenshot the SVG at high resolution
          const pngBuffer = await svgHandle.screenshot({ type: 'png', omitBackground: true });
          const pngBase64 = pngBuffer.toString('base64');
          const dataUri = `data:image/png;base64,${pngBase64}`;
          const totalSize = (pngBuffer.length / 1024).toFixed(1);

          // Slice the image into page-sized chunks and replace SVG
          const sliceInfo = await page.evaluate(async (imgSrc, index) => {
            const containers = document.querySelectorAll('.mermaid');
            const container = containers[index];
            if (!container) return { slices: 0 };

            // Load image to get dimensions
            const img = new Image();
            await new Promise((resolve, reject) => {
              img.onload = resolve;
              img.onerror = reject;
              img.src = imgSrc;
            });

            // Max height per slice (~800px fits comfortably on an A4 page with margins)
            const maxSliceHeight = 800;
            const sliceCount = Math.ceil(img.height / maxSliceHeight);

            // Clear container and remove visual styling (background/border) for multi-slice
            container.innerHTML = '';
            if (sliceCount > 1) {
              container.style.background = 'none';
              container.style.border = 'none';
              container.style.padding = '0.2em 0';
            }

            for (let s = 0; s < sliceCount; s++) {
              const startY = s * maxSliceHeight;
              const sliceH = Math.min(maxSliceHeight, img.height - startY);

              // Draw this slice onto a canvas
              const canvas = document.createElement('canvas');
              canvas.width = img.width;
              canvas.height = sliceH;
              const ctx = canvas.getContext('2d');
              ctx.drawImage(img, 0, startY, img.width, sliceH, 0, 0, img.width, sliceH);

              // Create img element for this slice
              const sliceImg = document.createElement('img');
              sliceImg.src = canvas.toDataURL('image/png');
              sliceImg.style.width = '100%';
              sliceImg.style.height = 'auto';
              sliceImg.style.display = 'block';
              sliceImg.style.margin = '0 auto';
              container.appendChild(sliceImg);
            }

            return {
              slices: sliceCount,
              origWidth: img.width,
              origHeight: img.height
            };
          }, dataUri, i);

          console.log(`✓ Mermaid #${i + 1}: ${sliceInfo.origWidth}x${sliceInfo.origHeight}px → ${sliceInfo.slices} slice(s) (${totalSize} KB total)`);
        }
        console.log(`✓ Rendered ${mermaidDivCount} Mermaid diagram(s)`);
      } catch (e) {
        console.warn(`⚠ Mermaid rendering issue: ${e.message}`);
      }
    }

    // Get current date for footer
    const today = new Date();
    const footerDateStr = today.toLocaleDateString('en-AU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    const footerMonthYear = today.toLocaleDateString('en-AU', {
      month: 'long',
      year: 'numeric'
    });

    // CRITICAL: printBackground: true is essential for rendering background colors
    await page.pdf({
      path: finalOutputPath,
      format: options.format || 'A4',
      landscape: options.landscape || false,
      printBackground: true,  // Forces background colors/images to render in PDF
      displayHeaderFooter: true,
      headerTemplate: '<div></div>',
      footerTemplate: `
        <div style="width: 100%; font-size: 9px; color: #6b7280; padding: 10px 40px; display: flex; justify-content: space-between; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
          <span>Version 1.0 | ${footerMonthYear} | Confidential</span>
          <span>Document generated on: ${footerDateStr}</span>
          <span>Page <span class="pageNumber"></span> of <span class="totalPages"></span></span>
        </div>
      `,
      margin: options.margin || {
        top: '0.5in',
        right: '0.5in',
        bottom: '0.75in',
        left: '0.5in'
      }
    });

    const fileSize = (fs.statSync(finalOutputPath).size / 1024).toFixed(2);
    console.log(`✓ PDF created: ${finalOutputPath}`);
    console.log(`✓ File size: ${fileSize} KB`);
    if (hasEmbeddedSignature) {
      console.log(`✓ Using embedded signature from markdown content`);
    } else if (signatureBase64) {
      console.log(`✓ Appended signature from: ${signaturePath}`);
    }
    console.log(`✓ Markdown successfully converted to PDF!`);

  } catch (error) {
    console.error('❌ Conversion failed:', error.message);
    process.exit(1);
  } finally {
    if (browser) await browser.close();
  }
}

// Parse CLI arguments
function parseArgs(args) {
  const result = { mdPath: null, outputPath: null, clientName: '', date: '' };

  for (let i = 2; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--client' && args[i + 1]) {
      result.clientName = args[++i];
    } else if (arg === '--date' && args[i + 1]) {
      result.date = args[++i];
    } else if (arg === '--logo' && args[i + 1]) {
      result.logoPath = args[++i];
    } else if (arg === '--signature' && args[i + 1]) {
      result.signaturePath = args[++i];
    } else if (arg === '--signer-name' && args[i + 1]) {
      result.signerName = args[++i];
    } else if (arg === '--signer-title' && args[i + 1]) {
      result.signerTitle = args[++i];
    } else if (arg === '--title' && args[i + 1]) {
      result.title = args[++i];
    } else if (!result.mdPath) {
      result.mdPath = arg;
    } else if (!result.outputPath) {
      result.outputPath = arg;
    }
  }

  return result;
}

if (require.main === module) {
  const args = parseArgs(process.argv);

  if (!args.mdPath) {
    console.error('Usage: node convert-markdown-to-pdf.js <markdown-file> [output-dir-or-path] [--client "Name"] [--date "YYYY-MM-DD"] [--title T] [--logo logo.png] [--signature sig.png --signer-name N --signer-title T]');
    console.error('');
    console.error('Examples:');
    console.error('  node convert-markdown-to-pdf.js document.md');
    console.error('  node convert-markdown-to-pdf.js document.md --client "Susan O\'Neil"');
    console.error('  node convert-markdown-to-pdf.js document.md ./output/ --client "John Smith" --date "2025-12-15"');
    process.exit(1);
  }

  convertMarkdownToPdf(args.mdPath, args.outputPath, {
    clientName: args.clientName,
    date: args.date,
    logoPath: args.logoPath,
    signaturePath: args.signaturePath,
    signerName: args.signerName,
    signerTitle: args.signerTitle,
    title: args.title
  });
}

module.exports = { convertMarkdownToPdf };
