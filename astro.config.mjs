// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// El sitio se publica en https://dcaceresc.github.io/en-el-camino/
// Toda ruta interna se construye con las utilidades de src/lib/site.ts,
// nunca con literales absolutos: el sitio no vive en la raíz del dominio.
export default defineConfig({
  site: 'https://dcaceresc.github.io',
  base: '/en-el-camino',
  output: 'static',
  trailingSlash: 'always',
  integrations: [sitemap()],
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark' },
      wrap: true,
    },
  },
});
