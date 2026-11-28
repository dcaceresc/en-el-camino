import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatDateES,
  formatISODate,
  slugify,
  isPublished,
  publishedEssays,
  categoriesOf,
  categoryIndex,
  essaysInCategory,
  relatedEssays,
} from '../src/lib/editorial.ts';

const essay = (id, overrides = {}) => ({
  id,
  data: {
    title: id,
    pubDate: new Date('2025-01-01T00:00:00Z'),
    category: 'Filosofía y existencia',
    categories: [],
    tags: [],
    related: [],
    draft: false,
    ...overrides,
  },
});

test('slugify produce identificadores estables sin acentos', () => {
  assert.equal(slugify('Filosofía y existencia'), 'filosofia-y-existencia');
  assert.equal(slugify('Mito y trascendencia'), 'mito-y-trascendencia');
  assert.equal(slugify('  Tecnología y humanidad  '), 'tecnologia-y-humanidad');
  assert.equal(slugify('Sociedad y poder'), 'sociedad-y-poder');
});

test('las fechas se escriben en español sin depender del entorno', () => {
  assert.equal(formatDateES(new Date('2025-04-27T00:00:00Z')), '27 de abril de 2025');
  assert.equal(formatDateES(new Date('2025-08-12T00:00:00Z')), '12 de agosto de 2025');
  assert.equal(formatISODate(new Date('2025-06-01T00:00:00Z')), '2025-06-01');
});

test('un borrador nunca cuenta como publicado', () => {
  assert.equal(isPublished(essay('a')), true);
  assert.equal(isPublished(essay('b', { draft: true })), false);
  assert.deepEqual(
    publishedEssays([essay('a'), essay('b', { draft: true })]).map((e) => e.id),
    ['a'],
  );
});

test('la lista publicada se ordena del más reciente al más antiguo', () => {
  const essays = [
    essay('antiguo', { pubDate: new Date('2025-04-27T00:00:00Z') }),
    essay('reciente', { pubDate: new Date('2025-08-12T00:00:00Z') }),
    essay('medio', { pubDate: new Date('2025-06-01T00:00:00Z') }),
  ];
  assert.deepEqual(publishedEssays(essays).map((e) => e.id), ['reciente', 'medio', 'antiguo']);
});

test('categorías: principal primero, adicionales después y sin repetir', () => {
  const e = essay('x', { category: 'Tecnología y humanidad', categories: ['Desarrollo y creación', 'Tecnología y humanidad'] });
  assert.deepEqual(categoriesOf(e), ['Tecnología y humanidad', 'Desarrollo y creación']);
});

test('una categoría nueva entra en el índice sin tocar plantillas', () => {
  const essays = [essay('a'), essay('b', { category: 'Categoría inédita' })];
  const index = categoryIndex(essays);
  assert.deepEqual(index.map((c) => c.slug), ['categoria-inedita', 'filosofia-y-existencia']);
  assert.deepEqual(index.map((c) => c.essays.length), [1, 1]);
});

test('el índice ignora los borradores', () => {
  const index = categoryIndex([essay('a'), essay('secreto', { draft: true, category: 'Sólo borrador' })]);
  assert.deepEqual(index.map((c) => c.name), ['Filosofía y existencia']);
  assert.deepEqual(essaysInCategory([essay('a'), essay('secreto', { draft: true })], 'filosofia-y-existencia').map((e) => e.id), ['a']);
});

test('un ensayo interdisciplinario aparece en todas sus categorías', () => {
  const inter = essay('inter', { category: 'Tecnología y humanidad', categories: ['Desarrollo y creación', 'Filosofía y existencia'] });
  const essays = [inter, essay('otro')];
  const slugs = categoryIndex(essays).map((c) => c.slug);
  assert.deepEqual(slugs, ['desarrollo-y-creacion', 'filosofia-y-existencia', 'tecnologia-y-humanidad']);
  for (const name of categoriesOf(inter)) {
    assert.ok(essaysInCategory(essays, slugify(name)).some((e) => e.id === 'inter'), name);
  }
});

test('las lecturas relacionadas priorizan lo declarado y excluyen el propio ensayo', () => {
  const target = essay('target', { category: 'Mito y trascendencia', related: ['declarado'] });
  const essays = [
    target,
    essay('declarado', { category: 'Historia e identidad', pubDate: new Date('2025-01-02T00:00:00Z') }),
    essay('misma-categoria', { category: 'Mito y trascendencia', pubDate: new Date('2025-01-03T00:00:00Z') }),
    essay('otra-categoria', { category: 'Sociedad y poder', pubDate: new Date('2025-01-04T00:00:00Z') }),
  ];
  const related = relatedEssays(target, essays, 3).map((e) => e.id);
  assert.deepEqual(related, ['declarado', 'misma-categoria', 'otra-categoria']);
  assert.ok(!related.includes('target'));
});

test('las lecturas relacionadas tampoco proponen borradores', () => {
  const related = relatedEssays(essay('a'), [essay('a'), essay('borrador', { draft: true })]);
  assert.deepEqual(related, []);
});
