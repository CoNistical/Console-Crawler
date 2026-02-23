(function() {
    const discovered = new Set();
    const validated = new Set();
    const failed = new Set();
    const queue = [];
    const processed = new Set();
    
    let isRunning = false;
    let processedCount = 0;
    let totalDiscover = 0;
    
    const config = {
        maxConcurrent: 5,
        delay: 100,
        timeout: 10000,
        maxDepth: 10
    };

function createUI() {
        const uiHTML = `
            <div id="crawler-ui" style="position: fixed; top: 10px; right: 10px; width: 400px; background: #1e1e1e; color: #fff; padding: 20px; border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,0.5); z-index: 999999; font-family: 'Segoe UI', sans-serif; max-height: 90vh; overflow: hidden; display: flex; flex-direction: column;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                    <h2 style="margin: 0; color: #4ec9b0; font-size: 18px;">|🕷️ Web Crawler</h2>
                    <button id="crawler-close" style="background: #c72e2e; border: none; color: white; padding: 5px 10px; cursor: pointer; border-radius: 4px; font-size: 12px;">✕</button>
                </div>
                
                <div style="background: #252526; padding: 15px; border-radius: 5px; margin-bottom: 15px;">
                    <div style="margin-bottom: 10px;">
                        <div style="color: #ce9178; font-size: 12px; margin-bottom: 3px;">Status</div>
                        <div id="crawler-status" style="color: #4ec9b0; font-weight: bold;">Ready</div>
                    </div>
                    
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 15px;">
                        <div>
                            <div style="color: #888; font-size: 11px;">Discovered</div>
                            <div id="crawler-discovered" style="color: #569cd6; font-size: 20px; font-weight: bold;">0</div>
                        </div>
                        <div>
                            <div style="color: #888; font-size: 11px;">Valid</div>
                            <div id="crawler-valid" style="color: #4ec9b0; font-size: 20px; font-weight: bold;">0</div>
                        </div>
                        <div>
                            <div style="color: #888; font-size: 11px;">Processed</div>
                            <div id="crawler-processed" style="color: #dcdcaa; font-size: 20px; font-weight: bold;">0</div>
                        </div>
                        <div>
                            <div style="color: #888; font-size: 11px;">Failed</div>
                            <div id="crawler-failed" style="color: #f48771; font-size: 20px; font-weight: bold;">0</div>
                        </div>
                    </div>

                    <div style="margin-top: 15px;">
                        <div style="color: #888; font-size: 11px; margin-bottom: 5px;">Progress</div>
                        <div style="background: #333; height: 8px; border-radius: 4px; overflow: hidden;">
                            <div id="crawler-progress" style="background: linear-gradient(90deg, #4ec9b0, #569cd6); height: 100%; width: 0%; transition: width 0.3s;"></div>
                        </div>
                    </div>
                </div>
                
                <button id="crawler-start" style="width: 100%; padding: 12px; background: #007acc; color: white; border: none; cursor: pointer; border-radius: 5px; font-weight: bold; font-size: 14px; margin-bottom: 10px;">
                    ▶️ Start Crawling
                </button>

                <button id="view-results" style="width: 100%; padding: 12px; background: #4ec9b0; color: #1e1e1e; border: none; cursor: pointer; border-radius: 5px; font-weight: bold; font-size: 14px;" disabled>
                    🌐 View Results in New Tab
                </button>
                
                <div style="flex: 1; overflow-y: auto; background: #252526; padding: 10px; border-radius: 5px; max-height: 250px; margin-top: 15px;">
                    <div id="crawler-log" style="font-size: 11px; color: #d4d4d4; font-family: 'Courier New', monospace;"></div>
                </div>
            </div>
        `;
        
        document.body.insertAdjacentHTML('beforeend', uiHTML);
        
        document.getElementById('crawler-close').addEventListener('click', () => {
            if (confirm('Stop crawling and close?')) {
                isRunning = false;
                document.getElementById('crawler-ui').remove();
            }
        });
        
        document.getElementById('crawler-start').addEventListener('click', startCrawling);
        document.getElementById('view-results').addEventListener('click', displayResults);
    }

    // Update UI
    function updateUI() {
        document.getElementById('crawler-discovered').textContent = discovered.size;
        document.getElementById('crawler-valid').textContent = validated.size;
        document.getElementById('crawler-processed').textContent = processedCount;
        document.getElementById('crawler-failed').textContent = failed.size;

        const progress = discovered.size > 0 ? (processedCount / discovered.size) * 100 : 0;
        document.getElementById('crawler-progress').style.width = progress + "%";

        
        if (!isRunning && processedCount > 0) {
            document.getElementById('view-results').disabled = false;
        }
    }

    function log(message, type = 'info') {
        const logEl = document.getElementById('crawler-log');
        const colors = { info: '#569cd6', success: '#4ec9b0', error: '#f48771' };
        const entry = `<div style="margin-bottom: 5px; color: ${colors[type] || '#fff'};">> ${message}</div>`;
        logEl.insertAdjacentHTML('afterbegin', entry);
    }

    function normalizeUrl(url) {
        try {
            const urlObj = new URL(url, window.location.href);
            urlObj.hash = '';
            return urlObj.origin + urlObj.pathname.replace(/\/$/, "");
        } catch (e) { return null; }
    }

    // Check the URL
    async function checkUrl(url, depth = 0) {
        if (processed.has(url) || depth > config.maxDepth) return;
        processed.add(url);
        processedCount++;
        
        try {
            const response = await fetch(url, { method: 'GET' });
            if (response.ok) {
                validated.add(url);
                log(`Valid: ${new URL(url).pathname}`, 'success');
                const html = await response.text();
                const doc = new DOMParser().parseFromString(html, 'text/html');
                doc.querySelectorAll('a[href]').forEach(a => {
                    const normalized = normalizeUrl(a.getAttribute('href'));
                    if (normalized && normalized.startsWith(window.location.origin) && !discovered.has(normalized)) {
                        discovered.add(normalized);
                        queue.push({ url: normalized, depth: depth + 1 });
                    }
                });
            } else {
                failed.add(url);
                log(`Error ${response.status}: ${new URL(url).pathname}`, 'error');
            }
        } catch (e) {
            failed.add(url);
        }
        updateUI();
        await new Promise(r => setTimeout(r, config.delay));
    }

    async function processQueue() {
        while (queue.length > 0 && isRunning) {
            const batch = queue.splice(0, config.maxConcurrent);
            await Promise.all(batch.map(item => checkUrl(item.url, item.depth)));
        }
    }

    // Start the delve
    async function startCrawling() {
        if (isRunning) return;
        isRunning = true;
        document.getElementById('crawler-start').disabled = true;
        document.getElementById('crawler-start').textContent = '🔄 Running...';
        
        const currentUrl = normalizeUrl(window.location.href);
        discovered.add(currentUrl);
        queue.push({ url: currentUrl, depth: 0 });
        
        await processQueue();
        
        isRunning = false;
        document.getElementById('crawler-start').textContent = '✓ Crawl Complete';
        log('Crawling finished.', 'success');
        updateUI();
    }

    // Display the results
    function displayResults() {
        const resWindow = window.open('', '_blank');
        const validList = Array.from(validated).sort().map(url => `<li><a href="${url}" target="_blank">${url}</a></li>`).join('');
        const failedList = Array.from(failed).sort().map(url => `<li style="color: #e74c3c;">${url}</li>`).join('');

        resWindow.document.write(`
            <html>
            <head>
                <title>Crawl Results - ${window.location.hostname}</title>
                <style>
                    body { font-family: sans-serif; padding: 40px; line-height: 1.6; background: #f4f7f6; }
                    .container { max-width: 900px; margin: auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
                    h1 { color: #2c3e50; border-bottom: 2px solid #4ec9b0; padding-bottom: 10px; }
                    h2 { margin-top: 30px; color: #34495e; }
                    ul { list-style: none; padding: 0; }
                    li { padding: 8px; border-bottom: 1px solid #eee; word-break: break-all; }
                    a { color: #007acc; text-decoration: none; }
                    a:hover { text-decoration: underline; }
                    .stats { display: flex; gap: 20px; margin-bottom: 20px; background: #eef2f3; padding: 15px; border-radius: 5px; }
                    .stat-box { font-weight: bold; }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1>Crawl Results for ${window.location.hostname}</h1>
                    <div class="stats">
                        <div class="stat-box">✅ Valid: ${validated.size}</div>
                        <div class="stat-box">❌ Failed: ${failed.size}</div>
                    </div>
                    
                    <h2>Valid Pages (${validated.size})</h2>
                    <ul>${validList || '<li>No valid pages found</li>'}</ul>
                    
                    <h2>Failed/404 Pages (${failed.size})</h2>
                    <ul>${failedList || '<li>No failed pages found</li>'}</ul>
                </div>
            </body>
            </html>
        `);
        resWindow.document.close();
    }

    createUI();
})();
