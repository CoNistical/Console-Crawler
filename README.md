# Console-Crawler
A lightweight, client-side web crawler written in vanilla JavaScript. This tool allows you to map out and validate internal links of a website directly from your browser's developer console. It features a real-time UI overlay, concurrency management, and a results summary view.

# Features
- Real-time UI: A floating dashboard to monitor discovery, validation, and processing status.
- Recursive Discovery: Automatically finds and follows internal links up to a defined depth.
- Concurrency Control: Processes multiple URLs simultaneously to speed up the "delve."
- Result Export: Generates a clean, formatted HTML report in a new tab upon completion.
- Logging: Live activity feed showing successful crawls and 404/error states.

# Installation & Usage
Since this is a client-side script, no installation is required.

Navigate to the website you wish to crawl.
Open your browser's Developer Tools (F12 or Ctrl+Shift+I).
Paste the contents of the script into the Console tab.
Press Enter.

Use the 🕷️ Web Crawler UI that appears in the top-right corner to start the process.

# Configuration
You can modify the config object at the top of the script to adjust the crawler's behavior:

Variable	Default	Description
maxConcurrent	5	Number of simultaneous fetch requests.
delay	100	Milliseconds to wait between request batches.
timeout	10000	Request timeout in milliseconds.
maxDepth	10	How many levels deep the crawler will follow links.

⚠️ Disclaimer
This tool is intended for educational and site-auditing purposes only. Ensure you have permission to crawl a website before running this script. Be mindful of the target server's resources—crawling with high concurrency can look like a DDoS attack or violate a site's Terms of Service.
