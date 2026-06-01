/**
 * Auto-running browser entry. Drop into a page via:
 *
 *   <script type="module" src="https://unpkg.com/mailhider/dist/browser.js"></script>
 *
 * Or import the side-effect for bundlers:
 *
 *   import 'mailhider/browser';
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
