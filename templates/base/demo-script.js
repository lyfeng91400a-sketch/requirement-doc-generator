        const DEMO_URL = '{{demo.url}}';
        let currentView = 'document';

        const barTitle = document.getElementById('bar-title');
        const toggleBtn = document.getElementById('toggle-btn');
        const viewDocument = document.getElementById('view-document');
        const viewPrototype = document.getElementById('view-prototype');
        const fullDemoIframe = document.getElementById('full-demo-iframe');

        function loadDemoIframe() {
            if (fullDemoIframe) fullDemoIframe.src = DEMO_URL + '?t=' + Date.now();
        }

        function reloadDemo() { loadDemoIframe(); }

        function switchToDocument() {
            currentView = 'document';
            viewDocument.classList.remove('view-hidden');
            if (viewPrototype) viewPrototype.classList.add('view-hidden');
            barTitle.innerHTML = '<span class="text-xl">📄</span><span>{{barLabel}}</span>';
            if (toggleBtn) {
                toggleBtn.textContent = '切换至：应用原型演示 👉';
                toggleBtn.className = 'bg-blue-600 hover:bg-blue-500 text-xs sm:text-sm px-3 sm:px-4 py-2 rounded-lg transition-colors font-medium flex-shrink-0';
            }
            document.body.style.overflow = '';
        }

        function switchToPrototype() {
            currentView = 'prototype';
            viewDocument.classList.add('view-hidden');
            if (viewPrototype) viewPrototype.classList.remove('view-hidden');
            barTitle.innerHTML = '<span class="text-xl">✨</span><span>交互原型演示区</span>';
            if (toggleBtn) {
                toggleBtn.textContent = '👈 {{backLabel}}';
                toggleBtn.className = 'bg-slate-700 hover:bg-slate-600 border border-slate-600 text-xs sm:text-sm px-3 sm:px-4 py-1.5 rounded-lg transition-colors font-medium flex-shrink-0';
            }
            loadDemoIframe();
            document.body.style.overflow = 'hidden';
        }

        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                if (currentView === 'document') switchToPrototype();
                else switchToDocument();
            });
        }

        const inlineIframe = document.getElementById('inline-demo-iframe');
        if (inlineIframe && 'IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting && inlineIframe.src === 'about:blank') {
                        inlineIframe.src = inlineIframe.dataset.src + '?t=' + Date.now();
                        observer.disconnect();
                    }
                });
            }, { rootMargin: '100px' });
            observer.observe(inlineIframe);
        } else if (inlineIframe) {
            inlineIframe.src = inlineIframe.dataset.src;
        }
