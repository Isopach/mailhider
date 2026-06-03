import { defineConfig } from 'tsup';

export default defineConfig({
  entry: {
    index: 'src/index.ts',
    browser: 'src/browser.ts',
    cli: 'src/cli.ts',
    runtime: 'src/runtime.ts',
  },
  format: ['esm', 'cjs'],
  dts: {
    entry: {
      index: 'src/index.ts',
      browser: 'src/browser.ts',
      runtime: 'src/runtime.ts',
    },
  },
  sourcemap: false,
  clean: true,
  splitting: false,
  shims: true,
  // Ship readable source, not minified. npm best practice — consumers' bundlers
  // (esbuild, webpack, vite, rollup) will minify downstream code themselves,
  // and unminified source keeps the package auditable by security tools and
  // by humans reading `node_modules/`. The bundle-size badge in the README is
  // measured by bundlephobia (which minifies + gzips for its own measurement),
  // so this does not change the "~1 KB" claim for end-user bundles.
  minify: false,
  target: 'es2020',
  banner: ({ format }) => ({
    js: format === 'esm' ? '' : '',
  }),
});
