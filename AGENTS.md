# Convenciones del proyecto

Sitio editorial estático construido con Astro 7, TypeScript y Content Collections. Se publica en
GitHub Pages bajo `/en-el-camino/`, de forma independiente del portafolio
`dcaceresc/dcaceresc.github.io`.

## Reglas que no se negocian

- **Nada de rutas absolutas escritas a mano.** Toda ruta interna pasa por `withBase` o
  `absoluteUrl` de `src/lib/site.ts`. El sitio no vive en la raíz del dominio.
- **No se reescribe la voz del autor.** Los ensayos no se corrigen, resumen ni estilizan sin
  autorización explícita. Un cambio de contenido editorial es una decisión del autor, no una mejora
  técnica.
- **Los identificadores de ensayo son estables.** El nombre del archivo es la URL publicada; los
  enlaces externos y el RSS dependen de él.
- **Las categorías se derivan.** No se mantienen listas fijas de categorías en plantillas: una
  categoría nueva aparece en el índice y en su página sin tocar rutas existentes.
- **Los borradores no se filtran a mano página por página.** `draft: true` se excluye en
  `src/lib/editorial.ts`; las páginas consumen esas funciones.
- **SQL, dependencias y servicios innecesarios no entran.** Sin servidor, base de datos, CMS,
  analítica ni cookies.

## Estructura

- `src/lib/editorial.ts` — reglas puras (fechas, slugs, borradores, categorías, relacionadas). No
  importa nada de Astro, de modo que puede probarse directamente con el runner de Node.
- `src/lib/site.ts` — identidad del sitio, `withBase`, `absoluteUrl`, tabla de rutas.
- `src/lib/essays.ts` — consultas a la colección y URLs de ensayo y categoría.
- `src/layouts/` — `BaseLayout` arma el documento y los metadatos; `EssayLayout` la lectura.
- `src/content/essays/` — contenido. `public/images/ensayos/` — portadas.

## Pruebas

`npm test` construye el sitio y ejecuta `tests/*.test.mjs`. La suite inspecciona el HTML construido
y la lógica editorial; no requiere navegador. Al cambiar una ruta, un metadato o una regla de
publicación, actualiza la prueba correspondiente y comprueba que falla antes del cambio cuando sea
posible.

Verificación manual pendiente en cada cambio visible: lectura a 320, 768 y 1440 px y contraste AA.

## Commits

Conventional Commits con título y cuerpo en español. El tipo y el alcance se mantienen en inglés:
`feat(contenido): ...`, `fix(rss): ...`, `test(sitio): ...`. Cuerpo obligatorio: qué cambió y por
qué. Un commit por unidad revisable; los ensayos y sus portadas viajan juntos.

No se hace push, se abre un pull request ni se fusiona nada sin decisión del autor. Los commits de
trabajo se hacen en una rama de funcionalidad.

## Contenido nuevo

Al publicar un ensayo: Markdown en `src/content/essays/`, portada WebP en `public/images/ensayos/`,
frontmatter completo y una categoría principal. Revisa que `npm test` siga en verde; el recuento de
ensayos publicados aparece en las pruebas y en `tests/README.md`.
