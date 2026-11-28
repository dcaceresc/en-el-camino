# En el camino

Publicación editorial personal abierta a la filosofía, la historia, la mitología, la cultura, la
tecnología y el desarrollo de software.

**Lema:** Nos encontramos en el camino.
**Sitio:** <https://dcaceresc.github.io/en-el-camino/>
**Portafolio profesional:** <https://dcaceresc.github.io/>

Este repositorio es independiente del portafolio `dcaceresc/dcaceresc.github.io`: tiene su propio
diseño, sus propios contenidos y su propio despliegue. Publicar aquí no exige desplegar el
portafolio, ni al contrario.

## Comandos

```bash
npm install        # instalar dependencias (versiones fijadas por package-lock.json)
npm run dev        # servidor de desarrollo
npm run build      # construcción estática en dist/
npm run preview    # revisar la construcción
npx astro check    # comprobación de tipos y plantillas
npm test           # construir y ejecutar la suite completa
```

Node 22.23.4 o superior. Las pruebas usan el runner integrado de Node sobre el HTML construido; no
requieren navegador.

## Rutas

| Ruta | Contenido |
| --- | --- |
| `/` | Presentación editorial, ensayo destacado y últimas publicaciones |
| `/ensayos/` | Archivo completo |
| `/ensayos/<slug>/` | Lectura individual |
| `/categorias/` | Índice de categorías derivado de los metadatos |
| `/categorias/<categoria>/` | Ensayos de una categoría |
| `/sobre/` | Propósito del proyecto y autor |
| `/rss.xml` | Suscripción |
| `/404.html` | Página no encontrada con navegación |

El sitio no vive en la raíz del dominio: se publica bajo `/en-el-camino/`. Por eso ninguna plantilla
escribe rutas absolutas a mano; todas pasan por `withBase` o `absoluteUrl` de `src/lib/site.ts`.

## Publicar un ensayo

1. Añade un Markdown en `src/content/essays/<slug>.md`. El nombre del archivo es el identificador y
   la URL publicada: no lo cambies después de publicar.
2. Copia la portada en `public/images/ensayos/` (WebP, alrededor de 1536 px de ancho).
3. Escribe el frontmatter:

```yaml
---
title: 'Título del ensayo'
description: 'Resumen que aparece en los índices y en el RSS.'
pubDate: '2026-01-15'
heroImage: '/images/ensayos/mi-portada.webp'
tags: ['Etiqueta uno', 'Etiqueta dos']
category: 'Filosofía y existencia'
categories: ['Reflexiones']   # opcional, categorías adicionales
related: ['otro-ensayo']      # opcional, lecturas relacionadas
draft: false                  # true lo mantiene fuera del sitio, los índices y el RSS
---
```

`updatedDate` es opcional y se muestra en la cabecera del ensayo.

Las categorías se derivan de los metadatos: una categoría nueva aparece en el índice y obtiene su
propia página sin tocar plantillas ni romper rutas existentes.

Los enlaces cruzados dentro del cuerpo pueden escribirse como `../<slug>`: desde
`/en-el-camino/ensayos/<slug>/` resuelven correctamente y no dependen de la ruta base.

## Estructura

```text
src/
├── components/    cabecera, pie, tarjeta de ensayo, lecturas relacionadas
├── content/essays/  los ensayos
├── layouts/       BaseLayout (documento) y EssayLayout (lectura)
├── lib/           site.ts (identidad y ruta base), editorial.ts (reglas puras), essays.ts
├── pages/         rutas del sitio
├── styles/        tokens y estilos globales
└── content.config.ts
```

## Diseño

Paleta editorial clásica: marfil `#F2EDE3`, tinta `#26231F`, burdeos `#732F37`, oro viejo `#A58B58`
y oliva `#666D5B`. Títulos en Cormorant Garamond y texto en Lora, servidas desde el propio sitio con
Fontsource. Columna de lectura de 65 a 75 caracteres, modo oscuro según la preferencia del sistema y
sin animaciones ni analítica.

## Despliegue

`.github/workflows/deploy.yml` construye y publica en GitHub Pages desde la rama `main` en cada
push: instala dependencias, comprueba tipos, construye, ejecuta las pruebas y publica el artefacto.
En el repositorio de GitHub hay que configurar Pages con origen «GitHub Actions».

## Estado y límites conocidos

- Los seis ensayos migrados conservan sus cuerpos originales y sus fechas; sólo se normalizaron los
  metadatos técnicos.
- Las portadas se convirtieron a WebP para no publicar 15 MB de PNG. Los originales permanecen en el
  historial del portafolio.
- El plan de implementación vive en `en-el-camino-plan-implementacion-v2.md` y el trabajo por tareas
  en `odd/tasks/blog-editorial.md`.
- Publicado en <https://dcaceresc.github.io/en-el-camino/> desde la rama `main` mediante GitHub
  Actions, con Pages configurado con origen «GitHub Actions». Verificado en vivo: portada, archivo,
  categorías, página de categoría, ensayo, RSS, portada de ensayo y 404 responden 200, y el canonical
  del ensayo apunta a su URL bajo la ruta base.
- El portafolio retiró el blog y conserva redirecciones estáticas en las antiguas URLs, que ya
  conducen a este sitio.
- Fuera del alcance inicial: búsqueda local, series de ensayos, bibliografía estructurada,
  suscripción por correo, dominio propio y recopilación en libro.
