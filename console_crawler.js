(function(){function a(a,b){const c=a.matchAll(x);for(let d of c){const a=d[0];q.add(a);const c=a.split("?")[1];c&&c.split("&").forEach(a=>{const[c]=a.split("=");c&&(!s.has(c)&&s.set(c,new Set),s.get(c).add(b||"Unknown source"))})}const d=a.matchAll(y);for(let c of d){const a=c[0],b=a.startsWith("http")?a:new URL(a,window.location.origin).href;r.add(b)}}async function b(b){if(!t.has(b)){t.add(b);try{f(`Fetching JS: ${new URL(b).pathname}`,"info");const c=await fetch(b);if(c.ok){const e=await c.text();a(e,b),f(`Processed JS: ${new URL(b).pathname} - Found ${q.size} endpoints`,"success"),d()}}catch(a){f(`Failed to fetch JS: ${new URL(b).pathname}`,"error")}}}async function c(){const a=Array.from(r);f(`Processing ${a.length} JS files...`,"info");for(const c of a)await b(c)}function d(){document.getElementById("crawler-discovered").textContent=l.size,document.getElementById("crawler-valid").textContent=m.size,document.getElementById("crawler-failed").textContent=n.size,document.getElementById("crawler-endpoints").textContent=q.size,document.getElementById("crawler-jsfiles").textContent=r.size,document.getElementById("crawler-params").textContent=s.size;const a=0<l.size?100*(v/l.size):0;document.getElementById("crawler-progress").style.width=a+"%",!u&&0<v&&(document.getElementById("view-results").disabled=!1)}function f(a,b="info"){const c=document.getElementById("crawler-log"),d=`<div style="margin-bottom: 5px; color: ${{info:"#569cd6",success:"#4ec9b0",error:"#f48771",discover:"#dcdcaa"}[b]||"#fff"};">> ${a}</div>`;c.insertAdjacentHTML("afterbegin",d)}function g(a){try{const b=new URL(a,window.location.href);return b.hash="",b.origin+b.pathname.replace(/\/$/,"")}catch(a){return null}}async function h(b,c=0){if(!(p.has(b)||c>w.maxDepth)){p.add(b),v++;try{const d=await fetch(b,{method:"GET"});if(d.ok){m.add(b),f(`Valid: ${new URL(b).pathname}`,"success");const e=await d.text(),h=new DOMParser().parseFromString(e,"text/html");a(e,b),h.querySelectorAll("a[href]").forEach(b=>{const a=g(b.getAttribute("href"));a&&a.startsWith(window.location.origin)&&!l.has(a)&&(l.add(a),o.push({url:a,depth:c+1}))}),h.querySelectorAll("script").forEach(c=>{if(c.src){const a=new URL(c.src,b).href;r.add(a)}else c.textContent&&a(c.textContent,b)})}else n.add(b),f(`Error ${d.status}: ${new URL(b).pathname}`,"error")}catch(a){n.add(b),f(`Failed: ${new URL(b).pathname}`,"error")}d(),await new Promise(a=>setTimeout(a,w.delay))}}async function i(){for(;0<o.length&&u;){const a=o.splice(0,w.maxConcurrent);await Promise.all(a.map(a=>h(a.url,a.depth)))}}async function j(){if(!u){u=!0,document.getElementById("crawler-start").disabled=!0,document.getElementById("crawler-start").textContent="\uD83D\uDD04 Running...",document.getElementById("crawler-status").textContent="Crawling...";const a=g(window.location.href);l.add(a),o.push({url:a,depth:0}),f("Starting comprehensive crawl...","success"),await i(),document.getElementById("crawler-status").textContent="Processing JS files...",f("Crawling complete. Processing JavaScript files...","success"),await c(),u=!1,document.getElementById("crawler-start").textContent="\u2713 Crawl Complete",document.getElementById("crawler-status").textContent="Complete",f(`Finished! Found ${q.size} endpoints, ${r.size} JS files, ${s.size} parameters`,"success"),d()}}function k(){const a=window.open("","_blank"),b=Array.from(m).sort().map(a=>`<li><a href="${a}" target="_blank">${a}</a></li>`).join(""),c=Array.from(n).sort().map(a=>`<li style="color: #e74c3c;">${a}</li>`).join(""),d=Array.from(q).sort().map(a=>{const b=a.startsWith("http")?a:window.location.origin+a;return`<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 10px; border-bottom: 1px solid #eee;">
                <div style="color: #666;">${a}</div>
                <div><a href="${b}" target="_blank" style="word-break: break-all;">${b}</a></div>
            </div>`}).join(""),e=Array.from(r).sort().map(a=>`<li><a href="${a}" target="_blank">${a}</a></li>`).join(""),f=Array.from(s.entries()).sort().map(([a,b])=>`<div style="display: grid; grid-template-columns: 200px 1fr; gap: 10px; padding: 10px; border-bottom: 1px solid #eee;">
                <div><strong>${a}</strong></div>
                <div style="color: #666; font-size: 0.9em;">${Array.from(b).join(", ")}</div>
            </div>`).join("");a.document.write(`
            <html>
            <head>
                <title>Advanced Crawl Results - ${window.location.hostname}</title>
                <style>
                    body { font-family: 'Segoe UI', sans-serif; padding: 40px; line-height: 1.6; background: #f4f7f6; color: #333; }
                    .container { max-width: 1200px; margin: auto; background: white; padding: 30px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
                    h1 { color: #2c3e50; border-bottom: 3px solid #4ec9b0; padding-bottom: 10px; }
                    h2 { margin-top: 30px; color: #34495e; border-left: 4px solid #007acc; padding-left: 10px; }
                    ul { list-style: none; padding: 0; }
                    li { padding: 10px; border-bottom: 1px solid #eee; word-break: break-all; }
                    a { color: #007acc; text-decoration: none; }
                    a:hover { text-decoration: underline; }
                    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 15px; margin-bottom: 30px; }
                    .stat-box { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 8px; text-align: center; }
                    .stat-box.success { background: linear-gradient(135deg, #4ec9b0 0%, #45b39d 100%); }
                    .stat-box.error { background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%); }
                    .stat-box.info { background: linear-gradient(135deg, #3498db 0%, #2980b9 100%); }
                    .stat-value { font-size: 32px; font-weight: bold; margin-top: 5px; }
                    .stat-label { font-size: 14px; opacity: 0.9; }
                    .section { background: #f8f9fa; padding: 15px; border-radius: 5px; margin: 20px 0; }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1>🕷️ Advanced Crawl Results for ${window.location.hostname}</h1>
                    
                    <div class="stats">
                        <div class="stat-box success">
                            <div class="stat-label">Valid Pages</div>
                            <div class="stat-value">${m.size}</div>
                        </div>
                        <div class="stat-box error">
                            <div class="stat-label">Failed Pages</div>
                            <div class="stat-value">${n.size}</div>
                        </div>
                        <div class="stat-box info">
                            <div class="stat-label">Endpoints Found</div>
                            <div class="stat-value">${q.size}</div>
                        </div>
                        <div class="stat-box">
                            <div class="stat-label">JS Files</div>
                            <div class="stat-value">${r.size}</div>
                        </div>
                        <div class="stat-box">
                            <div class="stat-label">Parameters</div>
                            <div class="stat-value">${s.size}</div>
                        </div>
                    </div>
                    
                    <div class="section">
                        <h2>✅ Valid Pages (${m.size})</h2>
                        <ul>${b||"<li>No valid pages found</li>"}</ul>
                    </div>
                    
                    <div class="section">
                        <h2>❌ Failed/404 Pages (${n.size})</h2>
                        <ul>${c||"<li>No failed pages found</li>"}</ul>
                    </div>
                    
                    <div class="section">
                        <h2>🎯 Endpoints Discovered (${q.size})</h2>
                        ${d||"<div style=\"padding: 10px;\">No endpoints found</div>"}
                    </div>
                    
                    <div class="section">
                        <h2>📜 JavaScript Files (${r.size})</h2>
                        <ul>${e||"<li>No JS files found</li>"}</ul>
                    </div>
                    
                    <div class="section">
                        <h2>🔑 Parameters Found (${s.size})</h2>
                        ${f||"<div style=\"padding: 10px;\">No parameters found</div>"}
                    </div>
                </div>
            </body>
            </html>
        `),a.document.close()}const l=new Set,m=new Set,n=new Set,o=[],p=new Set,q=new Set,r=new Set,s=new Map,t=new Set;let u=!1,v=0;const w={maxConcurrent:5,delay:100,timeout:1e4,maxDepth:10},x=/(?<=(\"|\%27|\`))\/[a-zA-Z0-9_?&=\/\-\#\.]*(?=(\"|\'|\%60))/g,y=/(?<=(\"|\'|\%60))(?:\/|https?:\/\/)[a-zA-Z0-9_?&=\/\-\#\.]+\.js(?:\?[^"'%60]*)?(?=(\"|\'|\%60))/g;(function(){document.body.insertAdjacentHTML("beforeend","\n            <div id=\"crawler-ui\" style=\"position: fixed; top: 10px; right: 10px; width: 450px; background: #1e1e1e; color: #fff; padding: 20px; border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,0.5); z-index: 999999; font-family: 'Segoe UI', sans-serif; max-height: 90vh; overflow: hidden; display: flex; flex-direction: column;\">\n                <div style=\"display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;\">\n                    <h2 style=\"margin: 0; color: #4ec9b0; font-size: 18px;\">\uD83D\uDD77\uFE0F Advanced Web Crawler</h2>\n                    <button id=\"crawler-close\" style=\"background: #c72e2e; border: none; color: white; padding: 5px 10px; cursor: pointer; border-radius: 4px; font-size: 12px;\">\u2715</button>\n                </div>\n                \n                <div style=\"background: #252526; padding: 15px; border-radius: 5px; margin-bottom: 15px;\">\n                    <div style=\"margin-bottom: 10px;\">\n                        <div style=\"color: #ce9178; font-size: 12px; margin-bottom: 3px;\">Status</div>\n                        <div id=\"crawler-status\" style=\"color: #4ec9b0; font-weight: bold;\">Ready</div>\n                    </div>\n                    \n                    <div style=\"display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin-top: 15px;\">\n                        <div>\n                            <div style=\"color: #888; font-size: 11px;\">Pages</div>\n                            <div id=\"crawler-discovered\" style=\"color: #569cd6; font-size: 18px; font-weight: bold;\">0</div>\n                        </div>\n                        <div>\n                            <div style=\"color: #888; font-size: 11px;\">Valid</div>\n                            <div id=\"crawler-valid\" style=\"color: #4ec9b0; font-size: 18px; font-weight: bold;\">0</div>\n                        </div>\n                        <div>\n                            <div style=\"color: #888; font-size: 11px;\">Failed</div>\n                            <div id=\"crawler-failed\" style=\"color: #f48771; font-size: 18px; font-weight: bold;\">0</div>\n                        </div>\n                        <div>\n                            <div style=\"color: #888; font-size: 11px;\">Endpoints</div>\n                            <div id=\"crawler-endpoints\" style=\"color: #dcdcaa; font-size: 18px; font-weight: bold;\">0</div>\n                        </div>\n                        <div>\n                            <div style=\"color: #888; font-size: 11px;\">JS Files</div>\n                            <div id=\"crawler-jsfiles\" style=\"color: #c586c0; font-size: 18px; font-weight: bold;\">0</div>\n                        </div>\n                        <div>\n                            <div style=\"color: #888; font-size: 11px;\">Parameters</div>\n                            <div id=\"crawler-params\" style=\"color: #9cdcfe; font-size: 18px; font-weight: bold;\">0</div>\n                        </div>\n                    </div>\n                    <div style=\"margin-top: 15px;\">\n                        <div style=\"color: #888; font-size: 11px; margin-bottom: 5px;\">Progress</div>\n                        <div style=\"background: #333; height: 8px; border-radius: 4px; overflow: hidden;\">\n                            <div id=\"crawler-progress\" style=\"background: linear-gradient(90deg, #4ec9b0, #569cd6); height: 100%; width: 0%; transition: width 0.3s;\"></div>\n                        </div>\n                    </div>\n                </div>\n                \n                <button id=\"crawler-start\" style=\"width: 100%; padding: 12px; background: #007acc; color: white; border: none; cursor: pointer; border-radius: 5px; font-weight: bold; font-size: 14px; margin-bottom: 10px;\">\n                    \u25B6\uFE0F Start Crawling\n                </button>\n                <button id=\"view-results\" style=\"width: 100%; padding: 12px; background: #4ec9b0; color: #1e1e1e; border: none; cursor: pointer; border-radius: 5px; font-weight: bold; font-size: 14px;\" disabled>\n                    \uD83C\uDF10 View Full Results\n                </button>\n                \n                <div style=\"flex: 1; overflow-y: auto; background: #252526; padding: 10px; border-radius: 5px; max-height: 250px; margin-top: 15px;\">\n                    <div id=\"crawler-log\" style=\"font-size: 11px; color: #d4d4d4; font-family: 'Courier New', monospace;\"></div>\n                </div>\n            </div>\n        "),document.getElementById("crawler-close").addEventListener("click",()=>{confirm("Stop crawling and close?")&&(u=!1,document.getElementById("crawler-ui").remove())}),document.getElementById("crawler-start").addEventListener("click",j),document.getElementById("view-results").addEventListener("click",k)})()})();
