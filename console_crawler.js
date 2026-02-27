(function(){async function a(){if(!y){const a=`${window.location.origin}/robots.txt`;m(`Fetching robots.txt from ${a}...`,"info");try{const c=await fetch(a);if(c.ok){const a=await c.text();b(a),m(`✓ robots.txt parsed successfully`,"success"),m(`  - ${x.disallowed.length} disallow rules`,"info"),m(`  - ${x.allowed.length} allow rules`,"info"),m(`  - Crawl delay: ${x.crawlDelay}ms`,"info")}else m(`No robots.txt found (${c.status}) - proceeding without restrictions`,"info")}catch(a){m(`Could not fetch robots.txt - proceeding without restrictions`,"info")}y=!0}}function b(a){const b=a.split("\n");let c=null,d=!1;for(let e of b){if(e=e.trim(),!e||e.startsWith("#"))continue;const[a,...b]=e.split(":"),f=b.join(":").trim();switch(a.toLowerCase()){case"user-agent":c=f.toLowerCase(),d="*"===c||"claudebot"===c;break;case"disallow":d&&f&&x.disallowed.push(f);break;case"allow":d&&f&&x.allowed.push(f);break;case"crawl-delay":if(d&&f){const a=1e3*parseFloat(f);x.crawlDelay=Math.max(a,x.crawlDelay),B.delay=x.crawlDelay}break;case"sitemap":f&&x.sitemaps.push(f);}}}function c(a){try{const b=new URL(a),c=b.pathname+b.search;for(let a of x.allowed)if(d(c,a))return!0;for(let a of x.disallowed)if(d(c,a))return!1;return!0}catch(a){return!0}}function d(a,b){if(b.includes("*")){const c=b.replace(/[.+?^${}()|[\]\\]/g,"\\$&").replace(/\*/g,".*"),d=new RegExp("^"+c);return d.test(a)}return a.startsWith(b)}function e(a,b){const c=a.matchAll(C);for(let d of c){const a=d[0];t.add(a);const c=a.split("?")[1];c&&c.split("&").forEach(a=>{const[c]=a.split("=");c&&(!v.has(c)&&v.set(c,new Set),v.get(c).add(b||"Unknown source"))})}const d=a.matchAll(D);for(let c of d){const a=c[0],b=a.startsWith("http")?a:new URL(a,window.location.origin).href;u.add(b)}}async function f(a){if(!w.has(a)){w.add(a);try{m(`Fetching JS: ${new URL(a).pathname}`,"info");const b=await fetch(a);if(b.ok){const c=await b.text();e(c,a),m(`Processed JS: ${new URL(a).pathname} - Found ${t.size} endpoints`,"success"),l()}}catch(b){m(`Failed to fetch JS: ${new URL(a).pathname}`,"error")}}}async function g(){const a=Array.from(u);m(`Processing ${a.length} JS files...`,"info");for(const b of a)await f(b)}function h(a){try{const b=new URL(a,window.location.href);return b.hash="",b.origin+b.pathname.replace(/\/$/,"")}catch(a){return null}}async function i(a,b=0){if(!(s.has(a)||b>B.maxDepth)){if(s.add(a),A++,!c(a))return m(`⛔ Blocked by robots.txt: ${new URL(a).pathname}`,"error"),q.add(a),void l();try{const c=await fetch(a,{method:"GET"});if(c.ok){p.add(a),m(`Valid: ${new URL(a).pathname}`,"success");const d=await c.text(),f=new DOMParser,g=f.parseFromString(d,"text/html");e(d,a),g.querySelectorAll("a[href]").forEach(a=>{const c=h(a.getAttribute("href"));c&&c.startsWith(window.location.origin)&&!o.has(c)&&(o.add(c),r.push({url:c,depth:b+1}))}),g.querySelectorAll("script").forEach(b=>{if(b.src){const c=new URL(b.src,a).href;u.add(c)}else b.textContent&&e(b.textContent,a)})}else q.add(a),m(`Error ${c.status}: ${new URL(a).pathname}`,"error")}catch(b){q.add(a),m(`Failed: ${new URL(a).pathname}`,"error")}l(),await new Promise(a=>setTimeout(a,B.delay))}}async function j(){for(;0<r.length&&z;){const a=r.splice(0,B.maxConcurrent);await Promise.all(a.map(a=>i(a.url,a.depth)))}}async function k(){if(!z){z=!0,document.getElementById("crawler-start").disabled=!0,document.getElementById("crawler-start").textContent="\uD83D\uDD04 Running...",document.getElementById("crawler-status").textContent="Fetching robots.txt...",await a();const b=h(window.location.href);o.add(b),r.push({url:b,depth:0}),document.getElementById("crawler-status").textContent="Crawling pages...",m("Starting comprehensive crawl...","success"),await j(),document.getElementById("crawler-status").textContent="Processing JS files...",m("Crawling complete. Processing JavaScript files...","success"),await g(),z=!1,document.getElementById("crawler-start").textContent="\u2713 Crawl Complete",document.getElementById("crawler-status").textContent="Complete",m(`Finished! Found ${t.size} endpoints, ${u.size} JS files, ${v.size} parameters`,"success"),l()}}function l(){document.getElementById("crawler-discovered").textContent=o.size,document.getElementById("crawler-valid").textContent=p.size,document.getElementById("crawler-failed").textContent=q.size,document.getElementById("crawler-endpoints").textContent=t.size,document.getElementById("crawler-jsfiles").textContent=u.size,document.getElementById("crawler-params").textContent=v.size;const a=0<o.size?100*(A/o.size):0;document.getElementById("crawler-progress").style.width=a+"%",!z&&0<A&&(document.getElementById("view-results").disabled=!1)}function m(a,b="info"){const c=document.getElementById("crawler-log"),d={info:"#569cd6",success:"#4ec9b0",error:"#f48771",discover:"#dcdcaa"}[b]||"#fff";c.insertAdjacentHTML("afterbegin",`<div style="margin-bottom: 5px; color: ${d};">>> ${a}</div>`)}function n(){const a=window.open("","_blank"),b=Array.from(p).sort().map(a=>`<li><a href="${a}" target="_blank">${a}</a></li>`).join(""),c=Array.from(q).sort().map(a=>`<li style="color: #e74c3c;">${a}</li>`).join(""),d=Array.from(t).sort().map(a=>{const b=a.startsWith("http")?a:window.location.origin+a;return`<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 10px; border-bottom: 1px solid #eee;">
                    <div style="color: #666;">${a}</div>
                    <div><a href="${b}" target="_blank" style="word-break: break-all;">${b}</a></div>
                </div>`}).join(""),e=Array.from(u).sort().map(a=>`<li><a href="${a}" target="_blank">${a}</a></li>`).join(""),f=Array.from(v.entries()).sort().map(([a,b])=>`<div style="display: grid; grid-template-columns: 200px 1fr; gap: 10px; padding: 10px; border-bottom: 1px solid #eee;">
                    <div><strong>${a}</strong></div>
                    <div style="color: #666; font-size: 0.9em;">${Array.from(b).join(", ")}</div>
                </div>`).join(""),g=`
            <div class="section">
                <h2>🤖 robots.txt Status</h2>
                <div style="padding: 10px;">
                    <p><strong>Fetched:</strong> ${y?"\u2713 Yes":"\u2717 No"}</p>
                    <p><strong>Disallow Rules:</strong> ${x.disallowed.length}</p>
                    ${0<x.disallowed.length?`<ul style="list-style: disc; padding-left: 20px;">${x.disallowed.map(a=>`<li>${a}</li>`).join("")}</ul>`:""}
                    <p><strong>Allow Rules:</strong> ${x.allowed.length}</p>
                    ${0<x.allowed.length?`<ul style="list-style: disc; padding-left: 20px;">${x.allowed.map(a=>`<li>${a}</li>`).join("")}</ul>`:""}
                    <p><strong>Crawl Delay:</strong> ${x.crawlDelay}ms</p>
                    <p><strong>Sitemaps:</strong> ${x.sitemaps.length}</p>
                    ${0<x.sitemaps.length?`<ul style="list-style: disc; padding-left: 20px;">${x.sitemaps.map(a=>`<li><a href="${a}" target="_blank">${a}</a></li>`).join("")}</ul>`:""}
                </div>
            </div>
        `;a.document.write(`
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
                            <div class="stat-value">${p.size}</div>
                        </div>
                        <div class="stat-box error">
                            <div class="stat-label">Failed Pages</div>
                            <div class="stat-value">${q.size}</div>
                        </div>
                        <div class="stat-box info">
                            <div class="stat-label">Endpoints Found</div>
                            <div class="stat-value">${t.size}</div>
                        </div>
                        <div class="stat-box">
                            <div class="stat-label">JS Files</div>
                            <div class="stat-value">${u.size}</div>
                        </div>
                        <div class="stat-box">
                            <div class="stat-label">Parameters</div>
                            <div class="stat-value">${v.size}</div>
                        </div>
                    </div>
                    
                    ${g}
                    
                    <div class="section">
                        <h2>✅ Valid Pages (${p.size})</h2>
                        <ul>${b||"<li>No valid pages found</li>"}</ul>
                    </div>
                    
                    <div class="section">
                        <h2>❌ Failed/Blocked Pages (${q.size})</h2>
                        <ul>${c||"<li>No failed pages found</li>"}</ul>
                    </div>
                    
                    <div class="section">
                        <h2>🎯 Endpoints Discovered (${t.size})</h2>
                        ${d||"<div style=\"padding: 10px;\">No endpoints found</div>"}
                    </div>
                    
                    <div class="section">
                        <h2>📜 JavaScript Files (${u.size})</h2>
                        <ul>${e||"<li>No JS files found</li>"}</ul>
                    </div>
                    
                    <div class="section">
                        <h2>🔑 Parameters Found (${v.size})</h2>
                        ${f||"<div style=\"padding: 10px;\">No parameters found</div>"}
                    </div>
                </div>
            </body>
            </html>
        `),a.document.close()}const o=new Set,p=new Set,q=new Set,r=[],s=new Set,t=new Set,u=new Set,v=new Map,w=new Set;let x={disallowed:[],allowed:[],crawlDelay:100,sitemaps:[]},y=!1,z=!1,A=0;const B={maxConcurrent:5,delay:100,timeout:1e4,maxDepth:10},C=/(?<=(\"|\%27|\`))\/[a-zA-Z0-9_?&=\/\-\#\.]*(?=(\"|\'|\%60))/g,D=/(?<=(\"|\'|\%60))(?:\/|https?:\/\/)[a-zA-Z0-9_?&=\/\-\#\.]+\.js(?:\?[^"'%60]*)?(?=(\"|\'|\%60))/g;(function(){document.body.insertAdjacentHTML("beforeend",`
            <div id="crawler-ui" style="position: fixed; top: 10px; right: 10px; width: 450px; background: #1e1e1e; color: #fff; padding: 20px; border-radius: 8px; box-shadow: 0 4px 20px rgba(0,0,0,0.5); z-index: 999999; font-family: 'Segoe UI', sans-serif; max-height: 90vh; overflow: hidden; display: flex; flex-direction: column;">
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                    <h2 style="margin: 0; color: #4ec9b0; font-size: 18px;">🕷️ Advanced Web Crawler</h2>
                    <button id="crawler-close" style="background: #c72e2e; border: none; color: white; padding: 5px 10px; cursor: pointer; border-radius: 4px; font-size: 12px;">✕</button>
                </div>
                
                <div style="background: #252526; padding: 15px; border-radius: 5px; margin-bottom: 15px;">
                    <div style="margin-bottom: 10px;">
                        <div style="color: #ce9178; font-size: 12px; margin-bottom: 3px;">Status</div>
                        <div id="crawler-status" style="color: #4ec9b0; font-weight: bold;">Ready</div>
                    </div>
                    
                    <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; margin-top: 15px;">
                        <div>
                            <div style="color: #888; font-size: 11px;">Pages</div>
                            <div id="crawler-discovered" style="color: #569cd6; font-size: 18px; font-weight: bold;">0</div>
                        </div>
                        <div>
                            <div style="color: #888; font-size: 11px;">Valid</div>
                            <div id="crawler-valid" style="color: #4ec9b0; font-size: 18px; font-weight: bold;">0</div>
                        </div>
                        <div>
                            <div style="color: #888; font-size: 11px;">Failed</div>
                            <div id="crawler-failed" style="color: #f48771; font-size: 18px; font-weight: bold;">0</div>
                        </div>
                        <div>
                            <div style="color: #888; font-size: 11px;">Endpoints</div>
                            <div id="crawler-endpoints" style="color: #dcdcaa; font-size: 18px; font-weight: bold;">0</div>
                        </div>
                        <div>
                            <div style="color: #888; font-size: 11px;">JS Files</div>
                            <div id="crawler-jsfiles" style="color: #c586c0; font-size: 18px; font-weight: bold;">0</div>
                        </div>
                        <div>
                            <div style="color: #888; font-size: 11px;">Parameters</div>
                            <div id="crawler-params" style="color: #9cdcfe; font-size: 18px; font-weight: bold;">0</div>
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
                    🌐 View Full Results
                </button>
                
                <div style="flex: 1; overflow-y: auto; background: #252526; padding: 10px; border-radius: 5px; max-height: 250px; margin-top: 15px;">
                    <div id="crawler-log" style="font-size: 11px; color: #d4d4d4; font-family: 'Courier New', monospace;"></div>
                </div>
            </div>
        `),document.getElementById("crawler-close").addEventListener("click",()=>{confirm("Stop crawling and close?")&&(z=!1,document.getElementById("crawler-ui").remove())}),document.getElementById("crawler-start").addEventListener("click",k),document.getElementById("view-results").addEventListener("click",n)})()})();
