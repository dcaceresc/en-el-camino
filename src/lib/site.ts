/**
 * Identidad del sitio y utilidades de ruta base.
 *
 * El sitio se publica bajo `/en-el-camino/`, así que ninguna plantilla debe
 * escribir rutas absolutas a mano: todas pasan por `withBase` o `absoluteUrl`.
 */

export const SITE = {
  name: 'En el camino',
  tagline: 'Nos encontramos en el camino.',
  description:
    'En el camino es un espacio de exploración intelectual donde la filosofía, la historia, la cultura, la tecnología y la creación convergen. No pretende ofrecer un mapa definitivo, sino compartir preguntas, ideas, experiencias y descubrimientos de una búsqueda permanente.',
  author: 'Diego Cáceres',
  portfolio: 'https://dcaceresc.github.io/',
  portfolioLabel: 'Portafolio profesional',
} as const;

/** Última barra eliminada: `''` si el sitio vive en la raíz, si no `/en-el-camino`. */
const BASE = (import.meta.env?.BASE_URL ?? '/en-el-camino').replace(/\/+$/, '');

const SITE_ORIGIN = (import.meta.env?.SITE ?? 'https://dcaceresc.github.io').replace(/\/+$/, '');

/** Ruta interna con la ruta base aplicada. */
export function withBase(path = '/'): string {
  const clean = path.startsWith('/') ? path : `/${path}`;
  if (!BASE) return clean;
  return clean === '/' ? `${BASE}/` : `${BASE}${clean}`;
}

/** URL absoluta y canónica de una ruta interna. */
export function absoluteUrl(path = '/'): string {
  return `${SITE_ORIGIN}${withBase(path)}`;
}

/** URL absoluta de un recurso servido desde `public/`. */
export function assetUrl(path: string): string {
  return withBase(path.startsWith('/') ? path : `/${path}`);
}

export const ROUTES = {
  home: '/',
  essays: '/ensayos/',
  essay: (id: string) => `/ensayos/${id}/`,
  categories: '/categorias/',
  category: (slug: string) => `/categorias/${slug}/`,
  about: '/sobre/',
  rss: '/rss.xml',
} as const;
