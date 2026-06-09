#!/usr/bin/env node
/**
 * 验证 requirement.html PDF 导出是否产生多页非空 PDF
 * 用法: node verify-pdf.mjs [file:///path/to/requirement.html | https://...]
 */
import { chromium } from 'playwright';

const url = process.argv[2] || 'https://lyfeng91400a-sketch.github.io/Wenchang--travel/requirement.html';

const browser = await chromium.launch();
const page = await browser.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 });
await page.waitForTimeout(2000);

const result = await page.evaluate(async () => {
  const { jsPDF } = window.jspdf;
  function appendCanvasToPdf(pdf, canvas, marginMm, startOnNewPage) {
    const contentWidth = pdf.internal.pageSize.getWidth() - marginMm * 2;
    const contentHeight = pdf.internal.pageSize.getHeight() - marginMm * 2;
    const scale = contentWidth / canvas.width;
    const sliceHeightPx = contentHeight / scale;
    let offsetY = 0, sliceIndex = 0;
    if (startOnNewPage && pdf.internal.getNumberOfPages() > 0) pdf.addPage();
    while (offsetY < canvas.height) {
      if (sliceIndex > 0) pdf.addPage();
      const h = Math.min(sliceHeightPx, canvas.height - offsetY);
      const sc = document.createElement('canvas');
      sc.width = canvas.width; sc.height = h;
      sc.getContext('2d').drawImage(canvas, 0, offsetY, canvas.width, h, 0, 0, canvas.width, h);
      pdf.addImage(sc.toDataURL('image/jpeg', 0.92), 'JPEG', marginMm, marginMm, contentWidth, h * scale);
      offsetY += h; sliceIndex++;
    }
  }

  const source = document.querySelector('#view-requirement .glass-card');
  source.querySelectorAll('.screen-only').forEach((el) => { el.style.display = 'none'; });
  source.querySelector('#pdf-demo-static')?.classList.remove('hidden');
  source.querySelectorAll('iframe, button').forEach((el) => { el.style.display = 'none'; });
  source.style.width = '794px';

  const blocks = [source.querySelector('.hero-pattern'), ...source.querySelectorAll('.pdf-section')].filter(Boolean);
  const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
  for (let i = 0; i < blocks.length; i++) {
    const canvas = await html2pdf().set({ html2canvas: { scale: 1, backgroundColor: '#fff', width: 794 } })
      .from(blocks[i]).toCanvas().get('canvas');
    appendCanvasToPdf(pdf, canvas, 10, i > 0);
  }
  const buf = pdf.output('arraybuffer');
  return { pages: pdf.internal.getNumberOfPages(), bytes: buf.byteLength, blocks: blocks.length };
});

console.log('URL:', url);
console.log('Result:', result);
console.log('Console errors:', errors.length);
console.log(result.pages >= result.blocks && result.bytes > 100000 ? 'PASS' : 'FAIL');

await browser.close();
process.exit(result.pages >= result.blocks && result.bytes > 100000 ? 0 : 1);
