# Deployment runbook — gp.dhanuksoftwares.com

Live demo: **https://gp.dhanuksoftwares.com**

| Item | Value |
|---|---|
| Repository | `github.com/aasheesh333/gp-pty` (public) |
| Host | Coolify on `148.113.44.36` (local API `http://127.0.0.1:8000`) |
| Coolify project | `G.P Pty Ltd` — `7grw0lbvmmxy66osi8wxas8r` |
| Environment | `production` — `df3lbzprsfgs4br4v9frtv38` |
| Application | `gp-pty-demo` — `9kvqar9n6bywhnrmkir0bdoc` |
| Build pack | Dockerfile, `/Dockerfile`, port `80` |
| DNS | Cloudflare `gp` A → `148.113.44.36`, **DNS only** |
| TLS | Let's Encrypt via Coolify/Traefik (auto-renew) |

## Deploy after a change

```bash
node build.mjs && node --test tests/*.test.mjs
git add -A && git commit -m "…" && git push
```

Coolify does not have a GitHub webhook for this app, so trigger the deploy:

```bash
TOKEN=$(grep COOLIFY_API_TOKEN /home/ubuntu/dhanuksoftwares/.env.local | cut -d= -f2- | tr -d "'")
curl -s -X POST -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" \
  -d '{"uuid":"9kvqar9n6bywhnrmkir0bdoc"}' \
  http://127.0.0.1:8000/api/v1/deploy
```

Or use the Coolify UI → project `G.P Pty Ltd` → `gp-pty-demo` → Deploy.

## Cache busting

`assetsVersion` in `src/site.mjs` is appended to CSS/JS URLs. **Bump it whenever
CSS or JS changes**, otherwise browsers and the 7-day asset cache keep the old
file. After deploying, verify the new value is in the page source.

## Checks

```bash
curl -sL -o /dev/null -w '%{http_code}\n' https://gp.dhanuksoftwares.com/
curl -sL -o /dev/null -w '%{http_code}\n' https://gp.dhanuksoftwares.com/nope   # 404
curl -sI https://gp.dhanuksoftwares.com/ | grep -i strict-transport
```

## Content handover

Replace before a real launch:

- `hello@gppty.co.bw` with the client's real email.
- Illustrative projects in `src/pages/projects.html` and the home page.
- Company registration, certifications, team and references.
- Remove the footer demo note, the `noindex` meta tag and the `Disallow: /`
  in `build.mjs` when the client approves the content.