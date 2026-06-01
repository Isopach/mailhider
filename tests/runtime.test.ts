import { describe, it, expect, beforeEach } from 'vitest';
import { obfuscate, runtimeScript, hydrate } from '../src/index';

describe('runtimeScript (embeddable JS string)', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('is plain JavaScript that decodes when injected and run', () => {
    document.body.innerHTML = obfuscate('hi@example.com');
    Object.defineProperty(document, 'readyState', { value: 'complete', configurable: true });
    // eslint-disable-next-line @typescript-eslint/no-implied-eval
    new Function(runtimeScript)();
    const a = document.querySelector('a');
    expect(a?.getAttribute('href')).toBe('mailto:hi@example.com');
    expect(a?.textContent).toBe('hi@example.com');
  });

  it('produces the same outer HTML as the TS hydrate() function', () => {
    Object.defineProperty(document, 'readyState', { value: 'complete', configurable: true });

    // Run runtimeScript path
    document.body.innerHTML = obfuscate('test@example.com');
    new Function(runtimeScript)();
    const fromRuntime = document.body.innerHTML;

    // Run TS hydrate path
    document.body.innerHTML = obfuscate('test@example.com');
    hydrate(document);
    const fromHydrate = document.body.innerHTML;

    expect(fromRuntime).toBe(fromHydrate);
  });
});
