# ADR 002: Local-First Hosting via Cloudflare Tunnels vs. Cloud PaaS

**Date**: 2026-04-26
**Status**: Accepted

**Context**: 
The application requires a Next.js server, a persistent SQLite database, and the ability to spin up heavy Chromium binaries via Python. Deploying this stack to Vercel is impossible due to serverless timeout limits and binary size constraints. Dedicated PaaS solutions (Render, Railway) incur monthly compute costs for heavy background workers. 

**Decision**: 
The entire stack will be hosted locally on an existing Linux machine. The Next.js frontend will be exposed to the internet securely using a Cloudflare Tunnel (`cloudflared`), allowing mobile access from anywhere.

**Consequences**:
* *Positive*: Zero monthly cloud hosting costs.
* *Positive*: Complete ownership of the cached SQLite database and extraction logic.
* *Positive*: The Cloudflare Tunnel eliminates the need to configure dynamic DNS or open ports on the local router, maintaining internal network security.
* *Negative*: The host machine must remain powered on and connected to the internet for the application to be available on mobile devices.
* *Mitigation*: The "on-demand" trigger architecture ensures that the heavy Playwright daemon only consumes CPU resources exactly when a chapter is requested, preserving battery life and system resources for primary local users.
