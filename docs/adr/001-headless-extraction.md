# ADR 001: On-Demand Headless Extraction vs. Static Fetching

**Date**: 2026-04-26
**Status**: Accepted

**Context**: 
The target platform utilizes heavy client-side JavaScript to render chapter content, hijack clipboard events, and continuously inject/move DOM nodes to serve advertisements. A standard `fetch` request or a simple HTML parser like Cheerio returns an empty or heavily obfuscated DOM, completely missing the actual novel text.

**Decision**: 
We will use an on-demand Playwright headless browser combined with Mozilla's Readability heuristic engine. The browser will execute the target's JavaScript locally, allowing the DOM to settle before extraction. 

**Consequences**:
* *Positive*: Completely bypasses anti-adblockers, clipboard hijacking, and DOM obfuscation.
* *Positive*: Readability heuristics ignore moving ad containers without requiring constant regex updates.
* *Negative*: Introduces a 4-8 second "cold start" latency when a user requests a new chapter. This requires careful UX management (loading states) on the frontend.
* *Negative*: High resource consumption during extraction.
