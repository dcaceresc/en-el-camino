import { getCollection, type CollectionEntry } from 'astro:content';
import { publishedEssays, categoryIndex, type CategoryEntry } from './editorial';
import { withBase, ROUTES } from './site';

export type Essay = CollectionEntry<'essays'>;

/** Todos los ensayos publicables, del más reciente al más antiguo. */
export async function getEssays(): Promise<Essay[]> {
  return publishedEssays(await getCollection('essays'));
}

/** Índice de categorías derivado de los metadatos de los ensayos publicables. */
export async function getCategories(): Promise<CategoryEntry<Essay>[]> {
  return categoryIndex(await getCollection('essays'));
}

export function essayUrl(id: string): string {
  return withBase(ROUTES.essay(id));
}

export function categoryUrl(slug: string): string {
  return withBase(ROUTES.category(slug));
}
