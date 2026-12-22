// Renders every non-home route to static HTML so first paint doesn't wait for JS.
import { build } from 'vite';
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const out = path.resolve('dist/.ssr');
await build({
  logLevel: 'warn',
  build: { ssr: 'src/entry-server.tsx', outDir: out, emptyOutDir: true, target: 'esnext', rollupOptions: { output: { entryFileNames: 'entry.mjs' } } },
  ssr: { noExternal: true },
});

const loc = (p) => (globalThis.window.location = { pathname: p, search: '', origin: 'https://copy.vryks.com' });
globalThis.window = { matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }), addEventListener() {}, devicePixelRatio: 1 };
globalThis.__SSR__ = true;

const { render } = await import(pathToFileURL(path.join(out, 'entry.mjs')).href);
const { caseStudies } = await import(pathToFileURL(path.resolve('src/content/work.ts')).href).catch(() => ({ caseStudies: [] }));
const routes = ['what-we-write', 'scripts', 'how-we-write', 'work', 'work-with-us', 'faq', 'start', ...caseStudies.map((c) => `work/${c.slug}`)];
const tpl = readFileSync('dist/index.html', 'utf8');
const start = tpl.indexOf('<div id="root">');
const end = tpl.indexOf('<script>if(location.pathname');
for (const r of routes) {
  loc('/' + r);
  const html = tpl.slice(0, start) + `<div id="root">${render()}</div>\n    ` + tpl.slice(end);
  mkdirSync(`dist/${r}`, { recursive: true });
  writeFileSync(`dist/${r}/index.html`, html.replace(/(rel="canonical" href=|property="og:url" content=)"https:\/\/copy\.vryks\.com\/"/g, `$1"https://copy.vryks.com/${r}"`).replace('<body class="is-loading">', '<body data-prerendered>'));
  console.log('prerendered /' + r);
}
rmSync(out, { recursive: true, force: true });
