import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(ROOT, 'dist');
const BASE = '/en-el-camino';
const ORIGIN = 'https://dcaceresc.github.io';

/** Ensayos publicados según el plan de migración: los seis, con sus fechas originales. */
const ESSAYS = [
  { id: 'la-corona-invisible-republicas-monarquicas-en-hispanoamerica', date: '2025-08-12', category: 'sociedad-y-poder' },
  { id: 'la-hispanidad-el-imperio-interior-olvidado', date: '2025-06-15', category: 'historia-e-identidad' },
  { id: 'el-despertar-del-rey-el-retorno-de-arturo', date: '2025-06-01', category: 'mito-y-trascendencia' },
  { id: 'la-muerte-de-dios-y-el-ocaso-de-los-valores', date: '2025-05-18', category: 'filosofia-y-existencia' },
  { id: 'el-vacio-existencial-postmoderno', date: '2025-05-06', category: 'filosofia-y-existencia' },
  { id: 'la-llamada-a-la-aventura', date: '2025-04-27', category: 'mito-y-trascendencia' },
];

const pageFile = (route) => {
  const withoutBase = route.startsWith(BASE) ? route.slice(BASE.length) : route;
  const rel = withoutBase.replace(/^\//, '');
  const direct = path.join(DIST, rel);
  if (fs.existsSync(direct) && fs.statSync(direct).isFile()) return direct;
  return path.join(DIST, rel, 'index.html');
};

const pageHtml = (route) => fs.readFileSync(pageFile(route), 'utf8');

const decodeEntities = (value) =>
  value
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#[xX]([0-9a-fA-F]+);/g, (_, code) => String.fromCodePoint(parseInt(code, 16)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&');

const toText = (html) =>
  decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim();

const words = (value) => (value.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []);

const containsSequence = (haystack, needle) => {
  if (needle.length === 0) return true;
  for (let i = 0; i + needle.length <= haystack.length; i += 1) {
    let matches = true;
    for (let j = 0; j < needle.length; j += 1) {
      if (haystack[i + j] !== needle[j]) {
        matches = false;
        break;
      }
    }
    if (matches) return true;
  }
  return false;
};

const markdownBlocks = (markdown) => {
  const body = markdown.replace(/^---\n[\s\S]*?\n---\n/, '');
  return body
    .split(/\n{2,}/)
    .map((block) =>
      block
        .replace(/^>\s?/gm, '')
        .replace(/`([^`]*)`/g, '$1')
        .replace(/\*\*([^*]+)\*\*/g, '$1')
        .replace(/\*([^*]+)\*/g, '$1')
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/<\/?[a-zA-Z][^>]*>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim(),
    )
    .filter((block) => words(block).length >= 8);
};

const collectHtml = (dir = DIST) => {
  const found = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) found.push(...collectHtml(full));
    else if (entry.name.endsWith('.html')) found.push(full);
  }
  return found;
};

const resolveInternal = (ref) => {
  const clean = decodeURI(ref.split('#')[0].split('?')[0]);
  if (!clean.startsWith(BASE)) return null;
  const rel = clean.slice(BASE.length).replace(/^\//, '');
  const asFile = path.join(DIST, rel);
  if (rel === '' ) return path.join(DIST, 'index.html');
  if (fs.existsSync(asFile) && fs.statSync(asFile).isFile()) return asFile;
  return path.join(DIST, rel, 'index.html');
};

const essayRoute = (id) => `/ensayos/${id}/`;

test('P02: se publican exactamente los seis ensayos con sus fechas originales', () => {
  const pages = collectHtml(path.join(DIST, 'ensayos')).filter((file) => !file.endsWith(`${path.sep}ensayos${path.sep}index.html`));
  assert.equal(pages.length, 6, 'deben existir seis páginas de ensayo');

  for (const essay of ESSAYS) {
    const file = pageFile(essayRoute(essay.id));
    assert.ok(fs.existsSync(file), `falta la ruta ${essayRoute(essay.id)}`);
    const html = fs.readFileSync(file, 'utf8');
    assert.match(html, new RegExp(`datetime="${essay.date}"`), `${essay.id} conserva su fecha original`);
  }
});

test('P03: los cuerpos migrados conservan su texto', () => {
  for (const essay of ESSAYS) {
    const markdown = fs.readFileSync(path.join(ROOT, 'src/content/essays', `${essay.id}.md`), 'utf8');
    const pageWords = words(toText(pageHtml(essayRoute(essay.id))));
    const blocks = markdownBlocks(markdown);
    assert.ok(blocks.length >= 3, `${essay.id} tiene cuerpo suficiente`);
    for (const block of blocks) {
      assert.ok(
        containsSequence(pageWords, words(block)),
        `${essay.id}: falta el bloque «${block.slice(0, 60)}…»`,
      );
    }
  }
});

test('P04: no hay enlaces ni imágenes internas rotas bajo la ruta base', () => {
  const broken = [];
  for (const file of collectHtml()) {
    const html = fs.readFileSync(file, 'utf8');
    const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((match) => match[1]);
    for (const ref of refs) {
      if (!ref.startsWith(BASE)) continue;
      const target = resolveInternal(ref);
      if (!target || !fs.existsSync(target)) {
        broken.push(`${path.relative(DIST, file)} -> ${ref}`);
      }
    }
  }
  assert.deepEqual(broken, [], `referencias internas rotas:\n${broken.join('\n')}`);
});

test('P04: los enlaces cruzados relativos entre ensayos resuelven a un ensayo existente', () => {
  for (const essay of ESSAYS) {
    const html = pageHtml(essayRoute(essay.id));
    const relatives = [...html.matchAll(/href="(\.\/|\.\.\/)([^"#?/]*)\/?"/g)].map((match) => match[2]);
    for (const relative of relatives) {
      assert.ok(
        ESSAYS.some((other) => other.id === relative),
        `${essay.id}: el enlace ../${relative} no apunta a un ensayo publicado`,
      );
    }
  }
});

test('P09: canonical, sitemap y RSS apuntan a las URLs publicadas', () => {
  const routes = [
    '/',
    '/ensayos/',
    '/categorias/',
    '/sobre/',
    ...ESSAYS.map((essay) => essayRoute(essay.id)),
    ...new Set(ESSAYS.map((essay) => `/categorias/${essay.category}/`)),
  ];

  for (const route of routes) {
    const html = pageHtml(route);
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    assert.equal(canonical, `${ORIGIN}${BASE}${route === '/' ? '/' : route}`, `canonical de ${route}`);
    assert.match(html, /<meta name="description" content="[^"]{20,}"/, `description de ${route}`);
    assert.match(html, /<meta property="og:title" content="[^"]+"/, `og:title de ${route}`);
    assert.match(html, new RegExp(`<link rel="alternate" type="application/rss\\+xml"[^>]*href="${BASE}/rss.xml"`), `rss de ${route}`);
  }

  const rss = fs.readFileSync(path.join(DIST, 'rss.xml'), 'utf8');
  assert.match(rss, new RegExp(`<link>${ORIGIN}${BASE}/</link>`), 'el canal vive bajo la ruta base');
  const rssLinks = [...rss.matchAll(/<item>[\s\S]*?<link>([^<]+)<\/link>[\s\S]*?<\/item>/g)].map((match) => match[1]);
  assert.equal(rssLinks.length, ESSAYS.length, 'el RSS publica los seis ensayos');
  for (const link of rssLinks) {
    assert.ok(link.startsWith(`${ORIGIN}${BASE}/ensayos/`), `enlace RSS bajo la ruta base: ${link}`);
    const route = link.slice(ORIGIN.length);
    assert.ok(fs.existsSync(pageFile(route)), `el enlace RSS ${link} existe`);
  }

  const sitemap = fs.readFileSync(path.join(DIST, 'sitemap-0.xml'), 'utf8');
  const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1]);
  assert.ok(sitemapUrls.length >= routes.length);
  for (const url of sitemapUrls) {
    assert.ok(url.startsWith(`${ORIGIN}${BASE}/`), `el sitemap no publica URLs fuera de la ruta base: ${url}`);
    assert.ok(fs.existsSync(pageFile(url.slice(ORIGIN.length))), `el sitemap apunta a una página existente: ${url}`);
  }
  const sitemapIndex = fs.readFileSync(path.join(DIST, 'sitemap-index.xml'), 'utf8');
  assert.match(sitemapIndex, new RegExp(`<loc>${ORIGIN}${BASE}/sitemap-0\\.xml</loc>`));
});

test('P14: un ensayo interdisciplinario usa una sola URL canónica en todas sus categorías', () => {
  // Los seis ensayos migrados declaran una única categoría; la principal y las
  // adicionales comparten siempre la misma URL de lectura.
  for (const essay of ESSAYS) {
    const html = pageHtml(essayRoute(essay.id));
    assert.equal(
      (html.match(/<link rel="canonical"/g) ?? []).length,
      1,
      `${essay.id} declara un único canonical`,
    );
    const categoryPage = pageHtml(`/categorias/${essay.category}/`);
    assert.match(
      categoryPage,
      new RegExp(`href="${BASE}${essayRoute(essay.id)}"`),
      `${essay.id} aparece en la categoría ${essay.category}`,
    );
  }
});

test('P15: el índice de categorías se deriva de los metadatos', () => {
  const expected = [...new Set(ESSAYS.map((essay) => essay.category))].sort();
  const indexHtml = pageHtml('/categorias/');
  const listed = [...indexHtml.matchAll(new RegExp(`href="${BASE}/categorias/([^"/]+)/"`, 'g'))].map((match) => match[1]);
  assert.deepEqual([...new Set(listed)].sort(), expected);

  for (const slug of expected) {
    const html = pageHtml(`/categorias/${slug}/`);
    const count = ESSAYS.filter((essay) => essay.category === slug).length;
    const label = count === 1 ? '1 ensayo' : `${count} ensayos`;
    assert.ok(toText(html).includes(label), `la categoría ${slug} informa «${label}»`);
  }
});

test('P12: ningún borrador llega a la salida publicada', () => {
  const dir = path.join(ROOT, 'src/content/essays');
  const sources = fs.readdirSync(dir).filter((file) => file.endsWith('.md'));
  const drafts = sources
    .filter((file) => /^draft:\s*true\s*$/m.test(fs.readFileSync(path.join(dir, file), 'utf8')))
    .map((file) => file.replace(/\.md$/, ''));

  assert.equal(sources.length - drafts.length, ESSAYS.length, 'sólo los seis ensayos publicados');

  for (const id of drafts) {
    assert.ok(!fs.existsSync(pageFile(essayRoute(id))), `el borrador ${id} no genera página de lectura`);
    const title = fs.readFileSync(path.join(dir, `${id}.md`), 'utf8').match(/^title:\s*'(.*)'\s*$/m)?.[1];
    if (!title) continue;
    for (const file of collectHtml()) {
      assert.ok(
        !toText(fs.readFileSync(file, 'utf8')).includes(title),
        `${path.relative(DIST, file)} publica el borrador «${title}»`,
      );
    }
  }
});

test('P08: estructura accesible en todas las páginas', () => {
  for (const file of collectHtml()) {
    const html = fs.readFileSync(file, 'utf8');
    const name = path.relative(DIST, file);
    assert.match(html, /<html lang="es"/, `${name}: idioma declarado`);
    assert.match(html, /<meta name="viewport" content="width=device-width, initial-scale=1"/, `${name}: viewport`);
    assert.match(html, /class="skip-link" href="#contenido"/, `${name}: enlace para saltar al contenido`);
    assert.match(html, /<main id="contenido" tabindex="-1">/, `${name}: destino del salto`);
    assert.equal((html.match(/<h1[\s>]/g) ?? []).length, 1, `${name}: un único h1`);
    assert.match(html, /<nav[^>]+aria-label="[^"]+"/, `${name}: navegación etiquetada`);
    assert.match(html, /<header class="site-header">/, `${name}: cabecera`);
    assert.match(html, /<footer class="site-footer">/, `${name}: pie`);

    for (const img of html.matchAll(/<img\b[^>]*>/g)) {
      assert.match(img[0], /alt="[^"]+"/, `${name}: toda imagen tiene texto alternativo`);
      assert.match(img[0], /width="\d+" height="\d+"/, `${name}: las imágenes declaran tamaño`);
    }
  }

  const css = fs.readFileSync(path.join(DIST, '_astro', fs.readdirSync(path.join(DIST, '_astro')).find((f) => f.endsWith('.css'))), 'utf8');
  assert.match(css, /:focus-visible/, 'foco visible');
  assert.match(css, /--measure/, 'columna de lectura declarada');
  assert.match(css, /prefers-color-scheme:\s*dark/, 'modo oscuro según el sistema');
  assert.match(css, /prefers-reduced-motion/, 'respeta la reducción de movimiento');
});

test('P11: el sitio es independiente del portafolio y no filtra rutas fuera de la base', () => {
  for (const file of collectHtml()) {
    const html = fs.readFileSync(file, 'utf8');
    const name = path.relative(DIST, file);
    const refs = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((match) => match[1]);
    for (const ref of refs) {
      const isExternal = /^(https?:|mailto:|#|\.\.?\/)/.test(ref);
      if (isExternal) continue;
      assert.ok(ref.startsWith(`${BASE}/`), `${name}: la ruta ${ref} no respeta la ruta base`);
    }
    assert.ok(!refs.some((ref) => ref.includes('dcaceresc.github.io/blog')), `${name}: sin enlaces al blog retirado del portafolio`);
  }
});

test('P05: ambos proyectos se enlazan sin duplicar contenidos', () => {
  const sobre = pageHtml('/sobre/');
  assert.match(sobre, /href="https:\/\/dcaceresc\.github\.io\/"/, 'Sobre el proyecto enlaza el portafolio');

  for (const route of ['/', '/ensayos/', '/sobre/']) {
    const html = pageHtml(route);
    assert.match(html, /href="https:\/\/dcaceresc\.github\.io\/"/, `${route}: el pie enlaza el portafolio`);
    assert.match(html, /href="\/en-el-camino\/rss\.xml"/, `${route}: el pie enlaza el RSS`);
  }

  // Ningún ensayo se reproduce completo fuera de su página de lectura.
  const home = toText(pageHtml('/'));
  for (const essay of ESSAYS) {
    const body = fs.readFileSync(path.join(ROOT, 'src/content/essays', `${essay.id}.md`), 'utf8');
    const longest = markdownBlocks(body).sort((a, b) => b.length - a.length)[0];
    assert.ok(!containsSequence(words(home), words(longest)), `${essay.id}: la portada no duplica el cuerpo completo`);
  }
});

test('P06: los identificadores migrados conservan las antiguas rutas del blog', () => {
  const legacy = fs.readdirSync(path.join(ROOT, 'src/content/essays')).filter((file) => file.endsWith('.md'));
  assert.equal(legacy.length, 6);
  for (const essay of ESSAYS) {
    assert.ok(legacy.includes(`${essay.id}.md`), `${essay.id} mantiene su identificador original`);
  }
});
