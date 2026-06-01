/**
 * Self-contained vanilla-JS runtime that decodes `.mh-email` elements
 * on page load. Designed to be embedded directly into a `<script>` tag
 * (no module loader needed). Mirrors the TypeScript `hydrate()` from index.ts.
 *
 * Kept in sync with `hydrate()` via tests/roundtrip.test.ts.
 */
export const runtimeScript = `(function(){
  function decode(root){
    var els = (root || document).querySelectorAll('.mh-email');
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.dataset.mhDecoded) continue;
      var u = (el.dataset.u || '').split('').reverse().join('');
      var d = (el.dataset.d || '').split('').reverse().join('');
      if (!u || !d) continue;
      var addr = u + '@' + d;
      var subj = el.dataset.mhSubject;
      var href = 'mailto:' + addr + (subj ? '?subject=' + encodeURIComponent(subj) : '');
      var mode = el.dataset.mhMode || 'reverse';

      if (mode === 'click' && el.tagName !== 'A') {
        (function (e, h, a) {
          e.setAttribute('role', 'button');
          e.setAttribute('tabindex', '0');
          e.style.cursor = 'pointer';
          function reveal() {
            var anchor = document.createElement('a');
            anchor.href = h;
            anchor.textContent = a;
            e.innerHTML = '';
            e.appendChild(anchor);
            e.dataset.mhDecoded = '1';
            anchor.click();
          }
          e.addEventListener('click', reveal, { once: true });
          e.addEventListener('keydown', function (ev) {
            if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); reveal(); }
          });
        })(el, href, addr);
        continue;
      }

      if (el.tagName === 'A') {
        el.setAttribute('href', href);
        var slot = el.querySelector('.mh-email-display');
        if (slot) {
          slot.textContent = addr;
        } else if (!(el.textContent || '').trim()) {
          el.textContent = addr;
        }
      } else {
        var anchor = document.createElement('a');
        anchor.href = href;
        anchor.textContent = addr;
        el.innerHTML = '';
        el.appendChild(anchor);
      }
      el.dataset.mhDecoded = '1';
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { decode(document); });
  } else {
    decode(document);
  }
  // Support for SPA frameworks that fire a custom event after navigations.
  // Hydejack: 'hy-push-state-load'. Astro: 'astro:page-load'.
  ['hy-push-state-load', 'astro:page-load', 'turbo:load'].forEach(function (evt) {
    document.addEventListener(evt, function () { decode(document); });
  });
})();`;
