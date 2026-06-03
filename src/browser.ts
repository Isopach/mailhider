/**
 * Auto-running browser entry. See the README for CDN usage and bundler
 * import patterns. This module has no exports — it self-installs a
 * DOMContentLoaded handler that hydrates `.mh-email` elements on the page,
 * plus listeners for common SPA navigation events.
 */
import { hydrate } from './index.js';

function run(): void {
  hydrate(document);
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
  // SPA framework navigation hooks.
  ['hy-push-state-load', 'astro:page-load', 'turbo:load'].forEach((evt) => {
    document.addEventListener(evt, run);
  });
}
