# Configure prose.ithinkandicode.space

This guide sets up a permanent Cloudflare Tunnel so that `https://prose.ithinkandicode.space` routes to your local Next.js server. The domain is managed by Porkbun, so DNS is added there manually (not via `cloudflared tunnel route dns`).

---

## Prerequisites

- `cloudflared` installed (`cloudflared --version`)
- A Cloudflare account (free tier is fine — tunnels don't require a paid plan)
- Access to Porkbun DNS for `ithinkandicode.space`

---

## Step 1 — Authenticate cloudflared

```bash
cloudflared tunnel login
```

This opens a browser. Log in to your Cloudflare account and click **Authorize**. A certificate is saved to `~/.cloudflared/cert.pem`.

---

## Step 2 — Create the tunnel

```bash
cloudflared tunnel create prose-proxy
```

Output includes a **tunnel ID** (a UUID like `a1b2c3d4-...`). Note it — you need it in steps 3 and 4. A credentials file is saved to `~/.cloudflared/<tunnel-id>.json`.

---

## Step 3 — Write the tunnel config

Create `~/.cloudflared/config.yml`:

```yaml
tunnel: <tunnel-id>
credentials-file: /home/finch/.cloudflared/<tunnel-id>.json

ingress:
  - hostname: prose.ithinkandicode.space
    service: http://localhost:3000
  - service: http_status:404
```

Replace `<tunnel-id>` with the UUID from step 2. A template is also at `deploy/cloudflared-config.yml` in the repo.

---

## Step 4 — Add the CNAME on Porkbun

In Porkbun DNS for `ithinkandicode.space`, add:

| Type  | Host  | Answer                          | TTL |
|-------|-------|---------------------------------|-----|
| CNAME | prose | `<tunnel-id>.cfargotunnel.com`  | 600 |

- **Host** is the subdomain only — `prose`, not `prose.ithinkandicode.space`.
- **Answer** is your tunnel ID followed by `.cfargotunnel.com`.
- No A record is needed. Porkbun has no proxy toggle; the tunnel handles routing.

---

## Step 5 — Test the tunnel

```bash
# Terminal 1 — run the app
npm run build && npm start

# Terminal 2 — run the tunnel
cloudflared tunnel --config ~/.cloudflared/config.yml run prose-proxy
```

After a minute or two (DNS propagation), `https://prose.ithinkandicode.space` should load your app. TLS is handled automatically by Cloudflare — no certificate setup needed.

---

## Step 6 — Run as system services (auto-start on boot)

```bash
sudo cp /home/finch/repos/ProseProxy/deploy/prose-proxy.service /etc/systemd/system/
sudo cp /home/finch/repos/ProseProxy/deploy/cloudflared.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable prose-proxy cloudflared
sudo systemctl start prose-proxy cloudflared
```

Check status:

```bash
sudo systemctl status prose-proxy
sudo systemctl status cloudflared
journalctl -u prose-proxy -f    # live app logs
journalctl -u cloudflared -f    # live tunnel logs
```

---

## Step 7 — Install the PWA

Open `https://prose.ithinkandicode.space` in Chrome or Safari on your phone and tap **Add to Home Screen**. After installation, ProseProxy appears in the share sheet and you can share chapter URLs directly to it.

---

## Troubleshooting

| Symptom | Likely cause |
|---|---|
| `ERR_TUNNEL_CONNECTION_FAILED` | Tunnel not running — check `systemctl status cloudflared` |
| DNS not resolving | CNAME not yet propagated — wait 1–5 min, check with `dig prose.ithinkandicode.space` |
| 404 from tunnel | Ingress rule missing or hostname typo in `config.yml` |
| App loads but extraction fails | Cloudflare blocking the headless browser — see extractor notes |
| Port 3000 not responding | Next.js not running — check `systemctl status prose-proxy` |
