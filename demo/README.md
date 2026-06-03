# mailhider live demo

A single self-contained `index.html` that demonstrates the three modes and runs a live scraper-style regex over its own HTML source so visitors can see what a bot would find.

**Live at:** https://mailhider.isopach.dev/

## Current deployment

Cloudflare Pages, connected to this repo. Project name `mailhider`, production branch `main`, build command empty, build output directory `demo`. Auto-deploys on every push to `main`.

The custom domain `mailhider.isopach.dev` is configured under the Pages project → Custom domains. The isopach.dev DNS zone lives at Namecheap, so the linkage is a CNAME at the registrar:

```
mailhider  CNAME  mailhider-bfh.pages.dev
```

Cloudflare verifies via HTTP-01 and issues the TLS cert automatically (~5–30 min after the CNAME goes live).

## Re-deploying elsewhere

The demo is a single static HTML file. Any static host works as long as it serves over HTTP/HTTPS (the page does a same-origin `fetch(window.location.href)` to read its own source bytes, which won't work from a `file://` URL).

Notes on common alternatives:
- **GitHub Pages**: only serves from `/` or `/docs`. Rename this folder to `docs/` if you want to switch.
- **Vercel / Netlify**: connect repo, set root directory to `demo`, no build command.
- **Cloudflare Workers**: don't bother. Workers custom domains require the zone to be on Cloudflare DNS, which Pages doesn't.

## Runtime source

The page loads the decoder runtime from `https://unpkg.com/mailhider/dist/browser.js`, so it always reflects the latest published version with no rebuild required. To pin a specific version (e.g. for a permanent demo of a particular release), change the script tag in `index.html` to `https://unpkg.com/mailhider@0.2.0/dist/browser.js`.
