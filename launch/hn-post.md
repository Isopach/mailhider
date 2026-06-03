# Show HN draft

A self-contained draft ready to copy-paste into https://news.ycombinator.com/submit. Pick the title variant you prefer, post Tue–Thu around 8–10am US Eastern for best timing, and stay in the thread for the first 2–3 hours to answer questions — that is where Show HN posts live or die.

---

## Title (pick one — 80 char limit)

**Recommended (problem-first, honest):**
> Show HN: Mailhider – Hide mailto: links from scrapers in 1 KB of JS

**Alternative (curiosity-first):**
> Show HN: I rewrote the 2009 “hide your email” trick in 1 KB with no deps

**Alternative (story-first, riskier — only if you can back it up in the body):**
> Show HN: After 400 spam mails from one mailto: link, I shipped Mailhider

Avoid: anything with “best”, “revolutionary”, “next-gen”, or emojis. HN downvotes them on sight.

---

## URL field

Leave blank and use the text post below. A text post does better than a link post for a launch where the story matters, and it lets you control the framing in the first paragraph. Put the demo and repo links inside the body.

---

## Body

Hi HN,

I put a plain `mailto:` link on a personal site last year and within a few weeks the inbox was getting hundreds of obvious harvester emails a month. The classic fixes — HTML entity encoding, `[at]`/`[dot]` text — were all defeated by scrapers a decade ago. Cloudflare Email Protection works but locks you into their proxy. So I wrote a small library that does the simplest thing that still works in 2026.

Mailhider stores the username and domain reversed in `data-*` attributes and reassembles the address client-side. A `curl` over the page or a regex over the HTML source finds nothing; a real visitor with JS gets a normal `<a href="mailto:...">` link they can click. There is also a click-to-reveal mode where the address isn't assembled until the visitor clicks the span — that one defeats headless Chrome/Playwright too, because most crawlers don't simulate clicks on every span on every page.

Honest about what it does NOT do: it will not stop a targeted attacker (the decoder is open source and the encoding is reversible by design), and it will not help if your address is also sitting in `feed.xml`, JSON-LD blocks, or Open Graph tags — those leak around the obfuscation. It is a cost-raising measure against bulk scraping, not a cryptographic protection. The README has a threat-model table that says exactly which scraper classes each mode beats.

Zero runtime dependencies, ~1 KB minified, works as a `<script>` tag, an ES module, or a CLI (`npx mailhider hello@example.com`). MIT.

- Live demo (runs a regex scan over its own source so you can see exactly what a scraper sees): https://mailhider.isopach.dev/
- Repo: https://github.com/isopach/mailhider
- npm: https://www.npmjs.com/package/mailhider

Things I would genuinely like feedback on:

1. Is the click-mode UX (one click opens the mail client; no “show, then click again”) the right trade-off, or is the extra interaction still a deal-breaker for you?
2. Anyone running a recent scraper toolchain — would love to know whether your stack defeats reverse mode out of the box, and what the false-negative rate looks like at scale.
3. Framework integrations I should ship next. Astro and 11ty seem obvious; Ghost and WordPress are tempting but a bigger lift.

Happy to answer anything.

---

## Pre-launch checklist

- [ ] Demo is live at https://mailhider.isopach.dev/ — confirm the four cards render and the "Scraper found:" lines populate (DNS hiccups or unpkg cache lag would show empty cards).
- [ ] npm page renders the new README cleanly. Publish a patch bump if the README on the registry is still the old one — npm only updates the rendered README on publish.
- [ ] GitHub repo has the description filled in, topics added (`email`, `privacy`, `anti-spam`, `static-site`, `jamstack`), and the latest release tagged.
- [ ] You are at a keyboard for the next 2–3 hours after posting. Replies in the first hour drive ranking more than upvotes do.
- [ ] First reply written in advance for the inevitable “but headless Chrome will still get it” comment — point them at the click-mode row of the threat-model table and acknowledge it’s a cost-raise, not a cure.

## Things that will be said in the comments (pre-write responses)

- **“This is just security through obscurity.”** Yes, deliberately. The threat model is bulk scraping, not targeted attack. Cost-raising is the entire point; raising the cost from $0 to a few cents per address is enough to push you below the marginal-revenue line for spam harvesting.
- **“Why not just use a contact form?”** Different UX trade-off. Contact forms add friction for visitors who already use a mail client; mailhider lets the `mailto:` workflow keep working. The two are complementary.
- **“Cloudflare already does this.”** Only inside their proxy. mailhider works on any static host (GitHub Pages, Netlify, Cloudflare Pages, S3, plain Apache).
- **“Headless browsers will defeat it.”** Reverse mode: yes, if they render and read the DOM. Click mode: no, unless they click every span on every page, which generic crawlers don’t. Threat-model table in the README is explicit about this.
- **“The `[at]`/`[dot]` fallback is useless against modern scrapers.”** Correct, that’s why it’s opt-in and labeled “weakest” in the demo. It exists for the small audience that cares about no-JS reachability over scraper resistance.

## After the post

If it gets traction, the natural follow-ups (in priority order):

1. Reply to every top-level comment within the first hour.
2. A short blog post on isopach.dev linking back to the HN thread — gives the post a second life on Reddit and the Astro/11ty Discords without re-posting the same content.
3. PR to `awesome-nodejs` and `awesome-privacy` once you have any social proof (downloads, GitHub stars, the HN post itself as a reference).

If it flops, that’s also data. Try r/webdev with a slightly different angle (“how I obfuscated emails on my Jekyll site”) two weeks later — never the same week, and never the same framing.
