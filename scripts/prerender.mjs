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

const loc = (p) => (globalThis.window.location = { pathname: p, search: '', origin: 'https://scripting.vryks.com' });
globalThis.window = { matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }), addEventListener() {}, devicePixelRatio: 1 };
globalThis.__SSR__ = true;

const { render } = await import(pathToFileURL(path.join(out, 'entry.mjs')).href);
const { caseStudies } = await import(pathToFileURL(path.resolve('src/content/work.ts')).href).catch(() => ({ caseStudies: [] }));
const c = (f) => import(pathToFileURL(path.resolve(`src/content/${f}.ts`)).href);
const [svc, faq] = await Promise.all([c('services'), c('faq')]);
const work = await c('work');
const meta = {
  'what-we-write': svc.whatWeWriteMeta, scripts: svc.scriptsMeta, 'how-we-write': svc.howWeWriteMeta,
  'work-with-us': svc.workWithUsMeta, work: work.workMeta, faq: faq.faqMeta, start: faq.startMeta,
  ...Object.fromEntries(caseStudies.map((x) => [`work/${x.slug}`, { title: `${x.title} | VRYKS Copy`, description: x.metaDescription }])),
};
const esc = (t) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const routes = ['what-we-write', 'scripts', 'how-we-write', 'work', 'work-with-us', 'faq', 'start', ...caseStudies.map((c) => `work/${c.slug}`)];
const tpl = readFileSync('dist/index.html', 'utf8');
const start = tpl.indexOf('<div id="root">');
const end = tpl.indexOf('<script>if(location.pathname');
for (const r of routes) {
  loc('/' + r);
  let html = tpl.slice(0, start) + `<div id="root">${render()}</div>\n    ` + tpl.slice(end);
  const m = meta[r];
  if (!m) throw new Error(`no meta for ${r}`);
  html = html
    .replace(/<title>.*?<\/title>/, `<title>${esc(m.title)}</title>`)
    .replace(/(name="description"\s+content=)"[^"]*"/, `$1"${esc(m.description)}"`)
    .replace(/(property="og:title" content=)"[^"]*"/, `$1"${esc(m.title)}"`)
    .replace(/(property="og:description" content=)"[^"]*"/, `$1"${esc(m.description)}"`);
  mkdirSync(`dist/${r}`, { recursive: true });
  writeFileSync(`dist/${r}/index.html`, html.replace(/(rel="canonical" href=|property="og:url" content=)"https:\/\/scripting\.vryks\.com\/"/g, `$1"https://scripting.vryks.com/${r}"`).replace('<body class="is-loading">', '<body data-prerendered>'));
  console.log('prerendered /' + r);
}
rmSync(out, { recursive: true, force: true });
