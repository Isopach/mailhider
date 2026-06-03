import { describe, it, expect } from 'vitest';
import { obfuscate, decode } from '../src/index';

describe('obfuscate', () => {
  it('produces HTML with reversed data attributes and no @ in source', () => {
    const html = obfuscate('hi@example.com');
    expect(html).toContain('data-u="ih"');
    expect(html).toContain('data-d="moc.elpmaxe"');
    expect(html).toContain('class="mh-email"');
    expect(html).not.toContain('@');
    expect(html).not.toContain('hi@example.com');
  });

  it('round-trips via decode()', () => {
    const inputs = [
      'hi@example.com',
      'sales@long-company-name.co.uk',
      'a.b.c@d.e.f.g',
      '12345@67890.com',
    ];
    for (const email of inputs) {
      const html = obfuscate(email);
      expect(decode(html)).toBe(email);
    }
  });

  it('renders an empty span with noscript fallback by default (no leakable text)', () => {
    const html = obfuscate('hi@example.com');
    expect(html).not.toContain('hi[at]');
    expect(html).not.toContain('hi@example.com');
    expect(html).toContain('<noscript>');
  });

  it('opts into the bracket fallback when bracketFallback: true', () => {
    const html = obfuscate('hi@example.com', { bracketFallback: true });
    expect(html).toContain('hi[at]example[dot]com');
  });

  it('accepts a custom label', () => {
    const html = obfuscate('hi@example.com', { label: 'Email me' });
    expect(html).toContain('Email me');
    expect(html).not.toContain('[at]');
  });

  it('uses "Show email" as the default label for click mode', () => {
    const html = obfuscate('hi@example.com', { mode: 'click' });
    expect(html).toContain('Show email');
  });

  it('marks click mode with data-mh-mode="click"', () => {
    const html = obfuscate('hi@example.com', { mode: 'click' });
    expect(html).toContain('data-mh-mode="click"');
  });

  it('includes subject when given', () => {
    const html = obfuscate('hi@example.com', { subject: 'Hello there' });
    expect(html).toContain('data-mh-subject="Hello there"');
  });

  it('escapes HTML in label and subject', () => {
    const html = obfuscate('hi@example.com', {
      label: 'Email <b>me</b>',
      subject: 'Hi "there"',
    });
    expect(html).toContain('Email &lt;b&gt;me&lt;/b&gt;');
    expect(html).toContain('data-mh-subject="Hi &quot;there&quot;"');
  });

  it('accepts a custom className', () => {
    const html = obfuscate('hi@example.com', { className: 'my-email' });
    expect(html).toContain('class="my-email"');
    expect(html).not.toContain('class="mh-email"');
  });

  it('throws on invalid email', () => {
    expect(() => obfuscate('no-at-sign')).toThrow();
    expect(() => obfuscate('@nostart')).toThrow();
    expect(() => obfuscate('noend@')).toThrow();
  });

  it('rejects inputs that would be unsafe in a mailto: URL', () => {
    // Newlines / CRLF (header-injection territory if interpolated into mailto:)
    expect(() => obfuscate('user\n@example.com')).toThrow();
    expect(() => obfuscate('user@exa\r\nmple.com')).toThrow();
    // Multiple @ signs
    expect(() => obfuscate('a@b@example.com')).toThrow();
    // Whitespace
    expect(() => obfuscate('user name@example.com')).toThrow();
    expect(() => obfuscate('user@exa mple.com')).toThrow();
    expect(() => obfuscate('  spaced@example.com  ')).toThrow();
    // Missing TLD
    expect(() => obfuscate('user@localhost')).toThrow();
    // Domain starting with a dot or hyphen
    expect(() => obfuscate('user@.com')).toThrow();
    expect(() => obfuscate('user@-bad.com')).toThrow();
    // Non-string input
    expect(() => obfuscate(undefined as unknown as string)).toThrow();
    expect(() => obfuscate(42 as unknown as string)).toThrow();
  });

  it('error message does not echo the offending input back', () => {
    // Don't help an attacker probe error-message reflection by including
    // their payload verbatim.
    try {
      obfuscate('payload-with-marker-XYZ123');
    } catch (e) {
      expect((e as Error).message).not.toContain('XYZ123');
    }
  });
});
