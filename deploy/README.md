# ProseProxy Deployment

## Quick start (temporary public URL, no Cloudflare account needed)

```bash
# Terminal 1 — run the app
npm run build && npm start

# Terminal 2 — expose it
cloudflared tunnel --url http://localhost:3000
```

Cloudflared prints a `https://*.trycloudflare.com` URL. Install that as the PWA on your phone. The URL changes every time you restart cloudflared, so use the named tunnel approach below for a stable URL.

---

## Named tunnel (permanent URL, requires Cloudflare account + domain)

### One-time setup

```bash
# 1. Authenticate (opens browser)
cloudflared tunnel login

# 2. Create the tunnel — prints a tunnel ID (UUID)
cloudflared tunnel create prose-proxy

# 3. Copy and edit the config
cp deploy/cloudflared-config.yml ~/.cloudflared/config.yml
# Edit ~/.cloudflared/config.yml — fill in YOUR_TUNNEL_ID and YOUR_HOSTNAME

# 4. Route your subdomain to the tunnel (requires domain in your Cloudflare account)
cloudflared tunnel route dns prose-proxy prose.yourdomain.com

# 5. Test it
npm run build && npm start &
cloudflared tunnel run prose-proxy
```

### Run as system services (auto-start on boot)

```bash
sudo cp deploy/prose-proxy.service /etc/systemd/system/
sudo cp deploy/cloudflared.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable prose-proxy cloudflared
sudo systemctl start prose-proxy cloudflared
```

Check status:
```bash
sudo systemctl status prose-proxy
sudo systemctl status cloudflared
journalctl -u prose-proxy -f     # live app logs
journalctl -u cloudflared -f     # live tunnel logs
```

---

## PWA install URL

Once the tunnel is running, navigate to your hostname in Chrome or Safari on your phone and tap **Add to Home Screen**. After installation, the ProseProxy icon will appear in your phone's share sheet.

---

## Notes

- The `prose-proxy.service` runs `npm run build` before starting. If you want faster restarts, pre-build manually and change `ExecStart` to just `npm start`.
- Cloudflare Tunnel routes traffic through Cloudflare's edge — your home IP is never exposed.
- The tunnel hostname must be on a domain you control in Cloudflare. If you don't have one, use the temporary `trycloudflare.com` URL.
