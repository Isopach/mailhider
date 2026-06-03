/**
 * mailhider. Hide email addresses on the web so scrapers can't read them.
 */

export type Mode = 'reverse' | 'click';

export interface ObfuscateOptions {
  /**
   * How the obfuscated email should be revealed in the browser.
   * - `reverse` (default): renders as a normal mailto link on page load.
   * - `click`: stays hidden until the visitor clicks. Defeats most JS-running bots
   *   because they don't simulate clicks on every span.
   */
  mode?: Mode;

  /**
   * Visible text shown to humans before (or in click mode, until) the email is
   * revealed. If omitted:
   * - In `reverse` mode the span renders empty with a `<noscript>` fallback
   *   message; nothing scrapeable, JS hydrates the real address.
   * - In `click` mode the default label is `"Show email"`.
   * Pass any custom string to override (e.g. `"Email us"`, `"📧 Get in touch"`).
   */
  label?: string;

  /**
   * Render the `user[at]domain[dot]tld` form as the visible text. Useful when
   * you want no-JS visitors to still be able to read the address, but be
   * aware that `[at]`/`[dot]`-aware scrapers can extract emails from this form.
   * Mutually exclusive with `label` (an explicit `label` wins).
   */
  bracketFallback?: boolean;

  /** mailto subject line. */
  subject?: string;

  /** CSS class on the wrapper. Default: `mh-email`. */
  className?: string;
}

const DEFAULT_CLASS = 'mh-email';

/**
 * Pragmatic email validation. Not RFC 5322 perfect (which would require quoted
 * local parts, IP-literal domains, etc.) but rejects the inputs that would
 * cause real problems when interpolated into `mailto:` URLs and `data-*`
 * attributes: whitespace, newlines/CRLF, control characters, multiple `@`s,
 * empty local or domain, missing TLD. Covers ~all addresses used in practice
 * (alphanumeric local + `._%+-`, dotted domains, any TLD length ≥ 1).
 */
const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$/;

function reverse(s: string): string {
  return s.split('').reverse().join('');
}

function escapeHtmlAttr(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/**
 * Render the human-readable obfuscated fallback: `user[at]domain[dot]tld`.
 * Shown to visitors with JS disabled and to scrapers that ignore JS.
 */
function bracketFallback(user: string, domain: string): string {
  return `${user}[at]${domain.replace(/\./g, '[dot]')}`;
}

/**
 * Encode an email into an obfuscated HTML snippet.
 *
 * @example
 *   obfuscate('hi@example.com')
 *   // → '<span class="mh-email" data-u="ih" data-d="moc.elpmaxe"><noscript>Enable JavaScript to view email.</noscript></span>'
 *
 *   obfuscate('hi@example.com', { label: 'Email me' })
 *   // → '<span class="mh-email" data-u="ih" data-d="moc.elpmaxe">Email me</span>'
 *
 *   obfuscate('hi@example.com', { bracketFallback: true })
 *   // → '<span class="mh-email" data-u="ih" data-d="moc.elpmaxe">hi[at]example[dot]com</span>'
 *
 *   obfuscate('hi@example.com', { mode: 'click' })
 *   // → '<span class="mh-email" data-u="ih" data-d="moc.elpmaxe" data-mh-mode="click">Show email</span>'
 */
export function obfuscate(email: string, options: ObfuscateOptions = {}): string {
  if (typeof email !== 'string' || !EMAIL_RE.test(email)) {
    // Keep the offending value out of the message if it might contain control
    // characters or excessive length (don't help an attacker who's piping
    // untrusted input into obfuscate() to probe error-message echo).
    throw new Error('mailhider: invalid email address');
  }
  const at = email.indexOf('@');
  const user = email.slice(0, at);
  const domain = email.slice(at + 1);

  const mode = options.mode ?? 'reverse';
  const className = options.className ?? DEFAULT_CLASS;

  let inner: string;
  if (options.label !== undefined) {
    inner = escapeHtmlText(options.label);
  } else if (options.bracketFallback) {
    inner = escapeHtmlText(bracketFallback(user, domain));
  } else if (mode === 'click') {
    inner = 'Show email';
  } else {
    inner = '<noscript>Enable JavaScript to view email.</noscript>';
  }

  const attrs: string[] = [
    `class="${escapeHtmlAttr(className)}"`,
    `data-u="${escapeHtmlAttr(reverse(user))}"`,
    `data-d="${escapeHtmlAttr(reverse(domain))}"`,
  ];
  if (mode === 'click') attrs.push('data-mh-mode="click"');
  if (options.subject) attrs.push(`data-mh-subject="${escapeHtmlAttr(options.subject)}"`);

  return `<span ${attrs.join(' ')}>${inner}</span>`;
}

/**
 * Decode an obfuscated snippet back to the email address. Mostly useful for tests.
 * Returns `null` if no decodable element was found.
 */
export function decode(html: string): string | null {
  const uMatch = html.match(/data-u="([^"]+)"/);
  const dMatch = html.match(/data-d="([^"]+)"/);
  if (!uMatch || !dMatch) return null;
  const user = reverse(uMatch[1]);
  const domain = reverse(dMatch[1]);
  return `${user}@${domain}`;
}

/**
 * Hydrate all `.mh-email` (or your custom class) elements found inside `root`.
 * Replaces them with real mailto anchors. Returns the number of elements decoded.
 */
export function hydrate(root: Document | HTMLElement = document, className = DEFAULT_CLASS): number {
  let count = 0;
  // Use getElementsByClassName instead of querySelectorAll(`.${className}`) so
  // arbitrary class strings (containing CSS metacharacters, spaces, etc.)
  // don't break selector parsing or open up selector-injection edge cases.
  // The live HTMLCollection is snapshotted to an array because we mutate the
  // DOM (replacing innerHTML, appending anchors) while iterating.
  const els = Array.from(root.getElementsByClassName(className)) as HTMLElement[];
  els.forEach((el) => {
    if (el.dataset.mhDecoded) return;
    const u = (el.dataset.u || '').split('').reverse().join('');
    const d = (el.dataset.d || '').split('').reverse().join('');
    if (!u || !d) return;
    const addr = `${u}@${d}`;
    const subj = el.dataset.mhSubject;
    const href = `mailto:${addr}${subj ? `?subject=${encodeURIComponent(subj)}` : ''}`;
    const mode = el.dataset.mhMode || 'reverse';

    if (mode === 'click' && el.tagName !== 'A') {
      el.setAttribute('role', 'button');
      el.setAttribute('tabindex', '0');
      (el as HTMLElement).style.cursor = 'pointer';
      const reveal = () => {
        const a = document.createElement('a');
        a.href = href;
        a.textContent = addr;
        el.innerHTML = '';
        el.appendChild(a);
        el.dataset.mhDecoded = '1';
        a.click();
      };
      el.addEventListener('click', reveal, { once: true });
      el.addEventListener('keydown', (ev) => {
        const k = (ev as KeyboardEvent).key;
        if (k === 'Enter' || k === ' ') {
          ev.preventDefault();
          reveal();
        }
      });
      return; // not yet decoded. wait for click
    }

    if (el.tagName === 'A') {
      // Pre-existing anchor: set href on it and fill any display slot.
      el.setAttribute('href', href);
      const slot = el.querySelector<HTMLElement>('.mh-email-display');
      if (slot) {
        slot.textContent = addr;
      } else if (!el.textContent?.trim()) {
        el.textContent = addr;
      }
    } else {
      // Standalone span: replace contents with a real anchor.
      const a = document.createElement('a');
      a.href = href;
      a.textContent = addr;
      el.innerHTML = '';
      el.appendChild(a);
    }
    el.dataset.mhDecoded = '1';
    count++;
  });
  return count;
}

export { runtimeScript } from './runtime.js';
