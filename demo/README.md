# mailhider live demo

A single self-contained `index.html` that demonstrates the three modes and runs a live scraper-style regex over its own HTML source so visitors can see what a bot would find.

## Deploy

Anywhere that serves static files. The page re-fetches itself over HTTP to read the raw source, so it must be served (not opened as a `file://` URL) for the "what a scraper sees" section to populate.

### GitHub Pages

In repo Settings → Pages → set source to "Deploy from a branch", branch `main`, folder `/demo`. Site lives at `https://isopach.github.io/mailhider/`.

### Cloudflare Pages

Connect the repo, set build output to `demo/`, leave build command empty. Custom domain `mailhider.isopach.dev` (or similar) in the project settings.

### isopach.dev subdir

Copy `demo/index.html` to `mailhider/index.html` under whatever the isopach.dev static root is and link from the site nav.

The page loads the runtime from `https://unpkg.com/mailhider/dist/browser.js`, so it always reflects the latest published version with no rebuild required.
