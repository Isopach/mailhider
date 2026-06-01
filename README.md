mailhider is a JavaScript library that hides email addresses in HTML source so scrapers can't extract them, while still rendering a working `mailto:` link for human visitors. It works as a `<script>` tag, an ES module, or a CLI.

# Table of Contents
- [Install mailhider](#install-mailhider)
- [Release Features](#release-features)
- [How to Hide](#how-to-hide)
  - [Quick start (script tag)](#quick-start)
  - [Build-time encoding (Node)](#build-time-encoding)
  - [Click-to-reveal mode](#click-to-reveal-mode)
  - [Custom label](#custom-label)
  - [mailto subject](#mailto-subject)
  - [Bracket fallback (no-JS friendly)](#bracket-fallback)
  - [Pre-existing anchor](#pre-existing-anchor)
  - [Custom CSS class](#custom-css-class)
- [CLI](#cli)
- [API Reference](#api-reference)
- [Framework Recipes](#framework-recipes)
  - [Jekyll](#jekyll)
  - [Hugo](#hugo)
  - [Astro, 11ty, Next.js](#astro-11ty-nextjs)
- [SPA Navigation Support](#spa-navigation-support)
- [Limitations](#limitations)
- [Report Bugs](#report-bugs)
- [LICENSE - "MIT"](#license---mit)

<br/>

# Install mailhider
> npm i mailhider

<br/>

# Release Features
### Version 0.1.0
- Initial release
- `obfuscate()` build-time encoder
- `hydrate()` runtime decoder
- Click-to-reveal mode
- CLI with `--mode`, `--label`, `--subject`, `--bracket-fallback`, `--class`, `--script`
- Auto-rehydration on Hydejack `hy-push-state-load`, Astro `astro:page-load`, Turbo `turbo:load`

<br/>

# How to Hide

## Quick start

Drop the obfuscated span into your HTML, and include the decoder script once anywhere on the page.

```html
<span class="mh-email" data-u="olleh" data-d="moc.elpmaxe">
  <noscript>Enable JavaScript to view email.</noscript>
</span>

<script src="https://unpkg.com/mailhider/dist/browser.js"></script>
```

`data-u` is the username (`hello`) reversed. `data-d` is the domain (`example.com`) reversed. The decoder reverses them at runtime and replaces the span with a `<a href="mailto:hello@example.com">hello@example.com</a>` anchor.

<br/>

## Build-time encoding

Generate the obfuscated HTML from JavaScript or TypeScript.

```javascript
const { obfuscate } = require('mailhider');

const html = obfuscate('hello@example.com');

// Output: <span class="mh-email" data-u="olleh" data-d="moc.elpmaxe"><noscript>Enable JavaScript to view email.</noscript></span>
```

Use the output anywhere you'd write static HTML: server-rendered templates, static site generators, build scripts.

<br/>

## Click-to-reveal mode

In click mode the email is not assembled until the visitor clicks. This defeats most JS-executing scrapers (headless Chrome, Playwright) because they don't simulate clicks on every span.

```javascript
const { obfuscate } = require('mailhider');

const html = obfuscate('hello@example.com', {
  mode: 'click'
});

// Output: <span class="mh-email" data-u="olleh" data-d="moc.elpmaxe" data-mh-mode="click">Show email</span>
```

The default label in click mode is `Show email`. Override with the `label` option.

<br/>

## Custom label

The visible text shown to humans (before the JS-decoded address replaces it).

```javascript
const { obfuscate } = require('mailhider');

const html = obfuscate('hello@example.com', {
  label: 'Email us'
});

// Output: <span class="mh-email" data-u="olleh" data-d="moc.elpmaxe">Email us</span>
```

<br/>

## mailto subject

Pre-fill the subject line of the assembled `mailto:` link.

```javascript
const { obfuscate } = require('mailhider');

const html = obfuscate('sales@example.com', {
  subject: 'Pricing inquiry'
});

// Output: <span class="mh-email" data-u="selas" data-d="moc.elpmaxe" data-mh-subject="Pricing inquiry"><noscript>Enable JavaScript to view email.</noscript></span>
```

The runtime decoder assembles `mailto:sales@example.com?subject=Pricing%20inquiry`.

<br/>

## Bracket fallback

When `bracketFallback: true`, the visible text uses the `user[at]domain[dot]tld` form instead of an empty `<noscript>` fallback. This lets no-JS visitors read the address, at the cost of being readable by scrapers that match `[at]` / `[dot]` variants.

```javascript
const { obfuscate } = require('mailhider');

const html = obfuscate('info@example.com', {
  bracketFallback: true
});

// Output: <span class="mh-email" data-u="ofni" data-d="moc.elpmaxe">info[at]example[dot]com</span>
```

<br/>

## Pre-existing anchor

To preserve existing button or link styling, write the anchor yourself and let the decoder fill in the `href`. Use a `<span class="mh-email-display">` slot to control where the assembled address text goes.

```html
<a class="mh-email button" data-u="olleh" data-d="moc.elpmaxe">
  <span>Contact →</span>
  <span class="mh-email-display"></span>
</a>
```

The decoder sets the anchor's `href` to `mailto:hello@example.com` and fills the `.mh-email-display` span with the assembled address.

<br/>

## Custom CSS class

If `mh-email` conflicts with existing styles, change the wrapper class.

```javascript
const { obfuscate } = require('mailhider');

const html = obfuscate('hello@example.com', {
  className: 'my-email'
});

// Output: <span class="my-email" data-u="olleh" data-d="moc.elpmaxe">...
```

Pass the matching class to `hydrate(root, className)` at runtime.

<br/>

# CLI

```
npx mailhider <email> [options]

Options:
  --mode=reverse|click    Obfuscation mode (default: reverse)
  --label=TEXT            Visible text (default: empty span with noscript fallback)
  --bracket-fallback      Use user[at]domain[dot]tld as the visible text
  --subject=TEXT          mailto subject line
  --class=NAME            CSS class on the wrapper (default: mh-email)
  --script                Also print the runtime <script> tag
  -h, --help              Show help
  -V, --version           Show version
```

Examples:
```
npx mailhider hello@example.com
npx mailhider support@example.com --mode=click --label="Email support"
npx mailhider sales@yourbusiness.com --subject="Pricing inquiry" --script
npx mailhider info@example.com --bracket-fallback
```

<br/>

# API Reference

```typescript
import { obfuscate, decode, hydrate, runtimeScript } from 'mailhider';

obfuscate(email: string, options?: ObfuscateOptions): string;
decode(html: string): string | null;
hydrate(root?: Document | HTMLElement, className?: string): number;
runtimeScript: string;
```

### `obfuscate(email, options)`

Returns the obfuscated HTML snippet.

```typescript
interface ObfuscateOptions {
  mode?: 'reverse' | 'click';   // Default: 'reverse'
  label?: string;                // Visible text. Default: empty + <noscript>
  bracketFallback?: boolean;     // Use user[at]domain[dot]tld as the visible text
  subject?: string;              // mailto subject
  className?: string;            // Default: 'mh-email'
}
```

### `decode(html)`

Recovers the email from an obfuscated snippet. Returns `null` if no decodable span is found.

```javascript
decode(obfuscate('hello@example.com'));
// Output: 'hello@example.com'
```

### `hydrate(root, className)`

Decodes every matching element under `root` and returns the count decoded. Default `root` is `document`, default `className` is `mh-email`. Idempotent. Re-running is a no-op for already-decoded elements.

### `runtimeScript`

The decoder runtime as a vanilla-JS IIFE string. Drop into a `<script>` tag for sites without a build step.

<br/>

# Framework Recipes

## Jekyll

```liquid
<!-- _includes/email.html -->
<span class="mh-email" data-u="{{ include.u }}" data-d="{{ include.d }}">
  <noscript>Enable JavaScript to view email.</noscript>
</span>
```

Add the decoder once in your layout:

```html
<script src="https://unpkg.com/mailhider/dist/browser.js"></script>
```

## Hugo

```html
{{/* layouts/shortcodes/email.html */}}
<span class="mh-email" data-u="{{ .Get "u" }}" data-d="{{ .Get "d" }}">
  <noscript>Enable JavaScript to view email.</noscript>
</span>
```

```
{{< email u="olleh" d="moc.elpmaxe" >}}
```

## Astro, 11ty, Next.js

`obfuscate()` is a plain function. Call it in any render path and output the returned HTML.

```javascript
import { obfuscate } from 'mailhider';

const html = obfuscate('hello@example.com');
```

<br/>

# SPA Navigation Support

The decoder re-runs automatically on these client-side navigation events:

- Hydejack: `hy-push-state-load`
- Astro: `astro:page-load`
- Turbo (Rails): `turbo:load`

For frameworks not in the list, call `hydrate()` yourself after navigation.

<br/>

# Limitations

- JS-executing scrapers (headless Chrome, Playwright). Use `mode: 'click'` for these cases.
- Off-page exposures: rendered emails in `feed.xml`, JSON-LD, sitemap.xml, Open Graph tags. Remove or blank those at the source.
- Image-rendered emails. For maximum security, render emails as images server-side.

<br/>

# Report Bugs
https://github.com/isopach/mailhider/issues

<br/>

# LICENSE - "MIT"
MIT
