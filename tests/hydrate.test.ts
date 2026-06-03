import { describe, it, expect, beforeEach } from 'vitest';
import { obfuscate, hydrate } from '../src/index';

describe('hydrate', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('converts an obfuscated span into a real mailto anchor', () => {
    document.body.innerHTML = obfuscate('hi@example.com');
    const count = hydrate(document);
    expect(count).toBe(1);
    const a = document.querySelector('a');
    expect(a).not.toBeNull();
    expect(a!.getAttribute('href')).toBe('mailto:hi@example.com');
    expect(a!.textContent).toBe('hi@example.com');
  });

  it('marks decoded elements so re-running hydrate is a no-op', () => {
    document.body.innerHTML = obfuscate('hi@example.com');
    hydrate(document);
    const second = hydrate(document);
    expect(second).toBe(0);
  });

  it('handles multiple elements on the page', () => {
    document.body.innerHTML = [
      obfuscate('a@one.com'),
      obfuscate('b@two.com'),
      obfuscate('c@three.com'),
    ].join('');
    expect(hydrate(document)).toBe(3);
    const anchors = document.querySelectorAll('a');
    expect(anchors).toHaveLength(3);
    expect(anchors[0].getAttribute('href')).toBe('mailto:a@one.com');
    expect(anchors[1].getAttribute('href')).toBe('mailto:b@two.com');
    expect(anchors[2].getAttribute('href')).toBe('mailto:c@three.com');
  });

  it('respects custom class names', () => {
    document.body.innerHTML = obfuscate('hi@example.com', { className: 'custom' });
    expect(hydrate(document, 'custom')).toBe(1);
    expect(document.querySelector('a')?.getAttribute('href')).toBe('mailto:hi@example.com');
  });

  it('encodes subject into mailto href', () => {
    document.body.innerHTML = obfuscate('hi@example.com', { subject: 'Pricing inquiry' });
    hydrate(document);
    expect(document.querySelector('a')?.getAttribute('href')).toBe(
      'mailto:hi@example.com?subject=Pricing%20inquiry'
    );
  });

  it('click mode does not reveal until user clicks', () => {
    document.body.innerHTML = obfuscate('hi@example.com', { mode: 'click' });
    hydrate(document);
    expect(document.querySelector('a')).toBeNull(); // still hidden
    const span = document.querySelector('.mh-email') as HTMLElement;
    expect(span.getAttribute('role')).toBe('button');
    expect(span.getAttribute('tabindex')).toBe('0');
  });

  it('fills .mh-email-display slot when present inside an anchor', () => {
    document.body.innerHTML = `
      <a class="mh-email" data-u="ih" data-d="moc.elpmaxe">
        <span>Email →</span>
        <span class="mh-email-display"></span>
      </a>
    `;
    hydrate(document);
    const a = document.querySelector('a');
    expect(a?.getAttribute('href')).toBe('mailto:hi@example.com');
    expect(a?.querySelector('.mh-email-display')?.textContent).toBe('hi@example.com');
  });

  it('does not leak the email into the live document until JS runs', () => {
    document.body.innerHTML = obfuscate('secret@target.com');
    // Before hydrate: HTML source has no @ symbol
    expect(document.body.innerHTML).not.toContain('@');
    expect(document.body.innerHTML).not.toContain('secret@target.com');
    // After hydrate: it's there
    hydrate(document);
    expect(document.body.innerHTML).toContain('mailto:secret@target.com');
  });

  it('handles class names containing CSS metacharacters without throwing', () => {
    // querySelectorAll(`.${className}`) would have thrown SyntaxError on these.
    // getElementsByClassName treats the string as an opaque class name,
    // so unusual but legal HTML class values still work.
    const cls = 'weird:class.with[meta]chars';
    document.body.innerHTML = `<span class="${cls}" data-u="ih" data-d="moc.elpmaxe"></span>`;
    expect(() => hydrate(document, cls)).not.toThrow();
    expect(document.querySelector('a')?.getAttribute('href')).toBe('mailto:hi@example.com');
  });

  it('returns zero (not throws) for an empty class name', () => {
    document.body.innerHTML = obfuscate('hi@example.com');
    expect(() => hydrate(document, '')).not.toThrow();
    // No element has an empty class, so nothing is decoded.
    expect(hydrate(document, '')).toBe(0);
  });
});
