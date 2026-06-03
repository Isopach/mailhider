#!/usr/bin/env node
/**
 * CLI for mailhider. Generates ready-to-paste obfuscated HTML for an email.
 */
import { obfuscate, runtimeScript } from './index.js';

const HELP = `mailhider. hide email addresses on the web

Usage:
  mailhider <email> [options]

Options:
  --mode=reverse|click   Obfuscation mode (default: reverse)
  --label=TEXT           Visible text (default: empty span with noscript fallback)
  --bracket-fallback     Show user[at]domain[dot]tld as the visible text
                         (no-JS friendly but readable to [at]/[dot]-aware scrapers)
  --subject=TEXT         mailto subject line
  --class=NAME           CSS class on the wrapper (default: mh-email)
  --script               Also print the runtime <script> tag
  -h, --help             Show this help
  -V, --version          Show version

Examples:
  mailhider hello@example.com
  mailhider support@example.com --mode=click --label="Email support"
  mailhider sales@yourbusiness.com --subject="Pricing inquiry" --script
  mailhider info@example.com --bracket-fallback
`;

interface Args {
  email?: string;
  mode?: 'reverse' | 'click';
  label?: string;
  bracketFallback?: boolean;
  subject?: string;
  class?: string;
  script?: boolean;
  help?: boolean;
  version?: boolean;
}

function parseArgs(argv: string[]): Args {
  const out: Args = {};
  for (const arg of argv) {
    if (arg === '-h' || arg === '--help') {
      out.help = true;
    } else if (arg === '-V' || arg === '--version') {
      out.version = true;
    } else if (arg === '--script') {
      out.script = true;
    } else if (arg === '--bracket-fallback') {
      out.bracketFallback = true;
    } else if (arg.startsWith('--mode=')) {
      const v = arg.slice('--mode='.length);
      if (v !== 'reverse' && v !== 'click') {
        throw new Error(`Invalid mode: "${v}" (use 'reverse' or 'click')`);
      }
      out.mode = v;
    } else if (arg.startsWith('--label=')) {
      out.label = arg.slice('--label='.length);
    } else if (arg.startsWith('--subject=')) {
      out.subject = arg.slice('--subject='.length);
    } else if (arg.startsWith('--class=')) {
      out.class = arg.slice('--class='.length);
    } else if (!arg.startsWith('-')) {
      if (out.email) throw new Error(`Unexpected extra argument: "${arg}"`);
      out.email = arg;
    } else {
      throw new Error(`Unknown option: "${arg}"`);
    }
  }
  return out;
}

async function main(): Promise<void> {
  let args: Args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (err) {
    console.error(`mailhider: ${(err as Error).message}\n`);
    console.error(HELP);
    process.exit(2);
  }

  if (args.help || (!args.email && !args.version)) {
    console.log(HELP);
    process.exit(args.email ? 0 : 0);
  }

  if (args.version) {
    // Kept in sync with package.json#version manually on release; consider
    // inlining via tsup `define` if release cadence picks up.
    console.log('mailhider 0.2.0');
    process.exit(0);
  }

  const html = obfuscate(args.email!, {
    mode: args.mode,
    label: args.label,
    bracketFallback: args.bracketFallback,
    subject: args.subject,
    className: args.class,
  });

  console.log(html);

  if (args.script) {
    console.log();
    console.log(`<script>${runtimeScript}</script>`);
  }
}

main().catch((err) => {
  console.error(`mailhider: ${(err as Error).message}`);
  process.exit(1);
});
