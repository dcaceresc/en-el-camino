import rss from '@astrojs/rss';
import { getEssays, essayUrl } from '../lib/essays';
import { SITE, absoluteUrl } from '../lib/site';
import { categoriesOf } from '../lib/editorial';

export async function GET() {
  const essays = await getEssays();

  return rss({
    title: SITE.name,
    description: SITE.description,
    // El canal vive bajo la ruta base, no en la raíz del dominio.
    site: absoluteUrl('/'),
    trailingSlash: true,
    items: essays.map((essay) => ({
      title: essay.data.title,
      description: essay.data.description,
      pubDate: essay.data.pubDate,
      link: essayUrl(essay.id),
      categories: categoriesOf(essay),
      author: SITE.author,
    })),
    customData: '<language>es</language>',
  });
}
