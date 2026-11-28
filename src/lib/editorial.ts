/**
 * Lógica editorial pura: fechas, identificadores, categorías y orden.
 *
 * Este módulo no depende de Astro ni del entorno de compilación, de modo que
 * las reglas que deciden qué se publica y cómo se agrupa pueden probarse
 * directamente, sin construir el sitio.
 */

export interface EssayLike {
  id: string;
  data: {
    title: string;
    pubDate: Date;
    category: string;
    categories?: string[];
    tags?: string[];
    related?: string[];
    draft?: boolean;
  };
}

const SPANISH_MONTHS = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

/** Fecha legible en español, sin depender de los datos regionales del entorno. */
export function formatDateES(date: Date): string {
  return `${date.getUTCDate()} de ${SPANISH_MONTHS[date.getUTCMonth()]} de ${date.getUTCFullYear()}`;
}

/** Fecha en formato ISO corto, para `datetime` y metadatos. */
export function formatISODate(date: Date): string {
  const month = `${date.getUTCMonth() + 1}`.padStart(2, '0');
  const day = `${date.getUTCDate()}`.padStart(2, '0');
  return `${date.getUTCFullYear()}-${month}-${day}`;
}

/** Identificador estable para una categoría: «Mito y trascendencia» -> «mito-y-trascendencia». */
export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/** Un ensayo se publica salvo que su metadato `draft` sea verdadero. */
export function isPublished(essay: EssayLike): boolean {
  return essay.data.draft !== true;
}

/** Sólo los ensayos publicables, del más reciente al más antiguo. */
export function publishedEssays<T extends EssayLike>(essays: T[]): T[] {
  return essays
    .filter(isPublished)
    .slice()
    .sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime());
}

/** Categoría principal primero y después las adicionales, sin repetir. */
export function categoriesOf(essay: EssayLike): string[] {
  const all = [essay.data.category, ...(essay.data.categories ?? [])];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const name of all) {
    const clean = name?.trim();
    if (!clean) continue;
    const key = slugify(clean);
    if (seen.has(key)) continue;
    seen.add(key);
    result.push(clean);
  }
  return result;
}

export interface CategoryEntry<T extends EssayLike> {
  name: string;
  slug: string;
  essays: T[];
}

/**
 * Índice de categorías derivado por completo de los metadatos: una categoría
 * nueva aparece en el índice sin tocar plantillas ni rutas existentes.
 */
export function categoryIndex<T extends EssayLike>(essays: T[]): CategoryEntry<T>[] {
  const bySlug = new Map<string, CategoryEntry<T>>();
  for (const essay of publishedEssays(essays)) {
    for (const name of categoriesOf(essay)) {
      const slug = slugify(name);
      const entry = bySlug.get(slug) ?? { name, slug, essays: [] };
      entry.essays.push(essay);
      bySlug.set(slug, entry);
    }
  }
  return [...bySlug.values()].sort((a, b) => a.name.localeCompare(b.name, 'es'));
}

/** Ensayos de una categoría, ya ordenados del más reciente al más antiguo. */
export function essaysInCategory<T extends EssayLike>(essays: T[], categorySlug: string): T[] {
  return publishedEssays(essays).filter((essay) =>
    categoriesOf(essay).some((name) => slugify(name) === categorySlug),
  );
}

/**
 * Lecturas relacionadas: primero las declaradas en `related`, después las de
 * la misma categoría principal y por último las más recientes.
 */
export function relatedEssays<T extends EssayLike>(essay: T, essays: T[], limit = 3): T[] {
  const declared = new Set(essay.data.related ?? []);
  const primary = slugify(essay.data.category);
  const candidates = publishedEssays(essays).filter((other) => other.id !== essay.id);
  const score = (other: T): number => {
    if (declared.has(other.id)) return 0;
    if (categoriesOf(other).some((name) => slugify(name) === primary)) return 1;
    return 2;
  };
  return candidates
    .slice()
    .sort((a, b) => score(a) - score(b) || b.data.pubDate.getTime() - a.data.pubDate.getTime())
    .slice(0, limit);
}
