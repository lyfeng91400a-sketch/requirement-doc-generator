        const PDF_FILENAME = '{{project.pdf_filename}}';

        function collectLinkRects(container) {
            return [...container.querySelectorAll('a[href]')].map(a => {
                let el = a, x = 0, y = 0;
                while (el && el !== container) {
                    x += el.offsetLeft;
                    y += el.offsetTop;
                    el = el.offsetParent;
                }
                return { url: a.href, x, y, w: a.offsetWidth, h: a.offsetHeight };
            }).filter(l => l.w > 0 && l.h > 0);
        }

        function waitForImages(container) {
            return Promise.all([...container.querySelectorAll('img')].map(img => {
                if (img.complete && img.naturalWidth > 0) return Promise.resolve();
                return new Promise(resolve => { img.onload = resolve; img.onerror = resolve; });
            }));
        }

        function addLinksToPdf(pdf, linkData, containerWidth, marginMm, contentHeightMm) {
            const pageWidth = pdf.internal.pageSize.getWidth();
            const innerWidth = pageWidth - marginMm * 2;
            const pxScale = innerWidth / containerWidth;
            linkData.forEach(link => {
                const scaledY = link.y * pxScale;
                const page = Math.min(Math.max(Math.floor(scaledY / contentHeightMm) + 1, 1), pdf.internal.getNumberOfPages());
                pdf.setPage(page);
                pdf.link(marginMm + link.x * pxScale, marginMm + (scaledY - (page - 1) * contentHeightMm), link.w * pxScale, link.h * pxScale, { url: link.url });
            });
        }

        function appendCanvasToPdf(pdf, canvas, marginMm, startOnNewPage) {
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();
            const contentWidth = pageWidth - marginMm * 2;
            const contentHeight = pageHeight - marginMm * 2;
            const scale = contentWidth / canvas.width;
            const sliceHeightPx = contentHeight / scale;
            let offsetY = 0, sliceIndex = 0;
            if (startOnNewPage && pdf.internal.getNumberOfPages() > 0) pdf.addPage();
            while (offsetY < canvas.height) {
                if (sliceIndex > 0) pdf.addPage();
                const currentSlicePx = Math.min(sliceHeightPx, canvas.height - offsetY);
                const sliceCanvas = document.createElement('canvas');
                sliceCanvas.width = canvas.width;
                sliceCanvas.height = currentSlicePx;
                sliceCanvas.getContext('2d').drawImage(canvas, 0, offsetY, canvas.width, currentSlicePx, 0, 0, canvas.width, currentSlicePx);
                pdf.addImage(sliceCanvas.toDataURL('image/jpeg', 0.92), 'JPEG', marginMm, marginMm, contentWidth, currentSlicePx * scale);
                offsetY += currentSlicePx;
                sliceIndex++;
            }
            return contentHeight;
        }

        async function captureBlock(block, canvasOpts) {
            return html2pdf().set({ html2canvas: canvasOpts }).from(block).toCanvas().get('canvas');
        }

        function stripExternalBackgrounds(root) {
            root.querySelectorAll('*').forEach(el => {
                const bg = getComputedStyle(el).backgroundImage;
                if (bg && bg !== 'none' && (bg.includes('http://') || bg.includes('https://')) && !bg.includes(window.location.origin)) {
                    el.style.backgroundImage = 'none';
                }
            });
        }

        async function inlineImages(container) {
            const backups = [];
            for (const img of container.querySelectorAll('img')) {
                if (!img.src || img.src.startsWith('data:')) continue;
                backups.push({ img, src: img.src });
                try {
                    await new Promise((resolve, reject) => {
                        const temp = new Image();
                        temp.crossOrigin = 'anonymous';
                        temp.onload = () => {
                            const canvas = document.createElement('canvas');
                            canvas.width = temp.naturalWidth;
                            canvas.height = temp.naturalHeight;
                            canvas.getContext('2d').drawImage(temp, 0, 0);
                            img.src = canvas.toDataURL('image/jpeg', 0.92);
                            resolve();
                        };
                        temp.onerror = reject;
                        temp.src = img.src + (img.src.includes('?') ? '&' : '?') + '_pdf=' + Date.now();
                    });
                } catch (e) { console.warn('图片内联失败:', img.src, e); }
            }
            return backups;
        }

        function restoreImages(backups) {
            backups.forEach(({ img, src }) => { img.src = src; });
        }

        async function downloadPDF() {
            const btn = document.getElementById('download-pdf-btn');
            const overlay = document.getElementById('pdf-generating-overlay');
            const source = document.querySelector('#view-document .glass-card');
            const topBar = document.getElementById('top-bar');
            const powered = document.querySelector('#view-document > .text-center.mt-12');
            if (!source) return;

            const screenOnlyEls = [...source.querySelectorAll('.screen-only')];
            const pdfDemo = source.querySelector('#pdf-demo-static');
            const hiddenEls = [];
            let imageBackups = [];

            btn.disabled = true;
            const origText = btn.textContent;
            btn.textContent = '正在生成 PDF...';
            overlay.classList.add('active');
            const scrollY = window.scrollY;
            window.scrollTo(0, 0);
            const origWidth = source.style.width;
            const origMaxWidth = source.style.maxWidth;

            try {
                if (topBar) topBar.style.display = 'none';
                screenOnlyEls.forEach(el => { el.style.display = 'none'; hiddenEls.push(el); });
                if (pdfDemo) pdfDemo.classList.remove('hidden');
                source.querySelectorAll('iframe, button').forEach(el => { el.style.display = 'none'; hiddenEls.push(el); });
                if (powered) powered.style.display = 'none';
                stripExternalBackgrounds(source);
                source.style.width = '794px';
                source.style.maxWidth = '794px';
                await waitForImages(source);
                imageBackups = await inlineImages(source);
                await new Promise(r => setTimeout(r, 300));

                const linkData = collectLinkRects(source);
                const marginMm = 10;
                const containerWidth = source.offsetWidth || 794;
                const canvasOpts = {
                    scale: 2, useCORS: true, allowTaint: false, logging: false,
                    scrollX: 0, scrollY: 0, width: 794, windowWidth: 794, backgroundColor: '#ffffff',
                    onclone: (clonedDoc, el) => {
                        stripExternalBackgrounds(el);
                        el.querySelectorAll('iframe, button, .screen-only, .html2pdf__page-break').forEach(n => n.remove());
                        const demo = el.querySelector('#pdf-demo-static');
                        if (demo) demo.classList.remove('hidden');
                        el.style.width = '794px';
                        el.style.maxWidth = '794px';
                    }
                };

                const { jsPDF } = window.jspdf;
                const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' });
                const blocks = [source.querySelector('.hero-pattern'), ...source.querySelectorAll('.pdf-section')].filter(Boolean);
                let contentHeight = pdf.internal.pageSize.getHeight() - marginMm * 2;
                for (let i = 0; i < blocks.length; i++) {
                    const canvas = await captureBlock(blocks[i], canvasOpts);
                    contentHeight = appendCanvasToPdf(pdf, canvas, marginMm, i > 0);
                }
                if (!pdf || pdf.internal.getNumberOfPages() < 1) throw new Error('PDF 页数为 0');
                try { addLinksToPdf(pdf, linkData, containerWidth, marginMm, contentHeight); }
                catch (linkErr) { console.warn('超链接标注失败:', linkErr); }
                pdf.save(PDF_FILENAME);
            } catch (err) {
                console.error('PDF 生成错误:', err);
                alert('PDF 生成失败：' + (err.message || '未知错误') + '。请刷新页面后重试。');
            } finally {
                source.style.width = origWidth;
                source.style.maxWidth = origMaxWidth;
                restoreImages(imageBackups);
                if (topBar) topBar.style.display = '';
                hiddenEls.forEach(el => { el.style.display = ''; });
                if (pdfDemo) pdfDemo.classList.add('hidden');
                if (powered) powered.style.display = '';
                overlay.classList.remove('active');
                window.scrollTo(0, scrollY);
                btn.disabled = false;
                btn.textContent = origText;
            }
        }

        document.getElementById('download-pdf-btn').addEventListener('click', downloadPDF);
