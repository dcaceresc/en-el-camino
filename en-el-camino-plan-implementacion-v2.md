# En el camino --- Plan de implementación

## 1. Objetivo

Crear una publicación editorial independiente abierta a la filosofía, la historia, la mitología, la cultura, la tecnología, el desarrollo de software y otros ámbitos de interés. Separar el blog del portafolio profesional sin perder la relación entre ambos proyectos.

**Nombre:** En el camino\
**Lema:** Nos encontramos en el camino.\
**Repositorio propuesto:** `dcaceresc/en-el-camino`\
**URL inicial:** `https://dcaceresc.github.io/en-el-camino/`

## 2. Decisiones aprobadas

-   Crear un repositorio independiente del portafolio `dcaceresc/dcaceresc.github.io`.
-   Utilizar Astro y generación estática.
-   Publicar gratuitamente mediante GitHub Pages y GitHub Actions.
-   Crear una identidad visual y editorial propia.
-   Mantener enlaces recíprocos entre ambos sitios.
-   Migrar los artículos existentes sin modificar su contenido sin autorización.
-   No adquirir un dominio inicialmente; dejar abierta esa posibilidad.

## 3. Identidad editorial

En el camino será una publicación personal de temática abierta: ensayos, reflexiones, artículos técnicos y experiencias. No se limitará a una disciplina ni exigirá que cada texto tenga un enfoque filosófico. Su identidad nace de la perspectiva del autor, la curiosidad y la exploración del mundo contemporáneo.

### Propuesta de presentación

> En el camino es un espacio de exploración intelectual donde la filosofía, la historia, la cultura, la tecnología y la creación convergen. No pretende ofrecer un mapa definitivo, sino compartir preguntas, ideas, experiencias y descubrimientos de una búsqueda permanente.

### Categorías propuestas

-   Filosofía y existencia.
-   Mito y trascendencia.
-   Historia e identidad.
-   Sociedad y poder.
-   Tecnología y humanidad.
-   Desarrollo y creación.
-   Reflexiones.

Mantener las etiquetas originales y permitir que cada ensayo tenga una categoría principal, categorías adicionales opcionales y múltiples etiquetas. La clasificación inicial es orientativa y debe poder modificarse.

### Libertad editorial y formatos

-   Admitir ensayos, artículos técnicos, tutoriales, opiniones y experiencias personales, sin obligar a relacionarlos con la filosofía.
-   Permitir nuevas categorías sin cambios en las plantillas ni en las rutas existentes. Generar índices desde los metadatos y evitar enumeraciones rígidas.
-   Mantener el diseño editorial también para textos técnicos: bloques de código con resaltado, tablas, diagramas y enlaces a repositorios.
-   Distinguir el portafolio (presentación profesional y productos) de En el camino (publicaciones, incluyendo las de desarrollo). Vincular artículos con proyectos cuando corresponda.

### Próximo ensayo: propuesta, no texto definitivo

**Título provisional:** El código ha muerto, ¿larga vida al desarrollador?

Explorar cómo la generación de código mediante IA cambia el oficio del desarrollador y qué importancia conservan el juicio, la comprensión, la intención y la responsabilidad humanas. Examinar la tesis de que escribir código a mano deja de ser central, sin presentarla como un hecho universal: considerar aprendizaje, depuración, verificación, seguridad y mantenimiento como contraejemplos o matices.

Estructura sugerida: el cambio del oficio; identidad profesional; la máquina como instrumento; el valor humano; un nuevo horizonte. Posibles referencias a investigar: Heidegger, Hannah Arendt y Viktor Frankl. Verificar las fuentes antes de publicar. Clasificar en Tecnología y humanidad, Desarrollo y creación y, si procede, Filosofía y existencia. No publicar automáticamente este borrador conceptual.

## 4. Identidad visual

Adoptar una estética editorial clásica y humanista, diferenciada de la interfaz tecnológica del portafolio.

  Color       HEX         Uso propuesto
  ----------- ----------- -----------------------
  Marfil      `#F2EDE3`   Fondo claro
  Tinta       `#26231F`   Texto principal
  Burdeos     `#732F37`   Enlaces y acentos
  Oro viejo   `#A58B58`   Detalles ornamentales
  Oliva       `#666D5B`   Elementos secundarios

-   Títulos: Cormorant Garamond.
-   Texto: Lora o Libre Baskerville (elegir una tras probar legibilidad).
-   Columna de lectura de aproximadamente 65--75 caracteres.
-   Imágenes de portada, citas destacadas y separadores discretos.
-   Diseño responsive, navegación por teclado, foco visible y contraste WCAG AA.
-   Modo oscuro opcional; respetar preferencias del sistema.
-   Evitar animaciones excesivas, estética de dashboard y elementos que distraigan de la lectura.
-   Utilizar imágenes propias o con licencias compatibles y registrar sus atribuciones.

## 5. Arquitectura de información

  -----------------------------------------------------------------------------------------------
  Ruta relativa al sitio       Función
  ---------------------------- ------------------------------------------------------------------
  `/`                          Presentación editorial, ensayo destacado y últimas publicaciones

  `/ensayos/`                  Archivo completo de publicaciones

  `/ensayos/[slug]/`           Lectura individual

  `/categorias/`               Índice de categorías

  `/categorias/[categoria]/`   Ensayos de una categoría

  `/sobre/`                    Propósito del proyecto y autor

  `/rss.xml`                   Suscripción RSS
  -----------------------------------------------------------------------------------------------

La cabecera debe incluir el nombre del proyecto y enlaces a Inicio, Ensayos y Sobre el proyecto. El pie de página incluirá el enlace al portafolio, RSS y la despedida editorial.

## 6. Arquitectura técnica

-   Astro estable, TypeScript y Content Collections.
-   Markdown para los ensayos; MDX únicamente si surge una necesidad concreta.
-   CSS con variables de diseño y componentes reutilizables.
-   Sin servidor, base de datos ni CMS obligatorio.
-   Dependencias mínimas y versiones fijadas mediante lockfile.

``` text
en-el-camino/
├── .github/workflows/deploy.yml
├── public/
│   ├── images/ensayos/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Header.astro
│   │   ├── Footer.astro
│   │   ├── EssayCard.astro
│   │   └── RelatedEssays.astro
│   ├── content/essays/
│   ├── layouts/
│   │   ├── BaseLayout.astro
│   │   └── EssayLayout.astro
│   ├── pages/
│   │   ├── index.astro
│   │   ├── sobre.astro
│   │   ├── ensayos/
│   │   ├── categorias/
│   │   └── rss.xml.ts
│   ├── styles/global.css
│   └── content.config.ts
├── astro.config.mjs
├── AGENTS.md
└── README.md
```

### Modelo de contenido

Conservar `title`, `description`, `pubDate`, `heroImage` y `tags` del blog original. Normalizar las fechas a ISO y las etiquetas a arreglos sin alterar su significado. Añadir `category`, `categories` (arreglo opcional de categorías adicionales), `draft` (false por defecto) y opcionalmente `updatedDate`, `related` y referencias bibliográficas. Mantener identificadores estables para evitar enlaces rotos.

### Configuración de GitHub Pages

``` js
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://dcaceresc.github.io',
  base: '/en-el-camino',
  output: 'static',
  integrations: [sitemap()],
});
```

Instalar la integración de sitemap antes de utilizarla. Adaptar enlaces, imágenes, RSS y metadatos a la ruta base mediante utilidades centralizadas; no asumir que el sitio se publica en `/`. Verificar la configuración contra la versión de Astro instalada.

## 7. Migración de contenido

Origen: `dcaceresc.github.io/src/content/blog/`.

  ---------------------------------------------------------------------------------------------------------
  Fecha original   Ensayo                                                          Categoría sugerida
  ---------------- --------------------------------------------------------------- ------------------------
  2025-04-27       La llamada a la aventura: el inicio de mi viaje                 Mito y trascendencia

  2025-05-06       El vacio existencial postmoderno                                Filosofía y existencia

  2025-05-18       La muerte de Dios y el ocaso de los valores                     Filosofía y existencia

  2025-06-01       El despertar del rey: el retorno de Arturo                      Mito y trascendencia

  2025-06-15       La Hispanidad: el imperio interior olvidado                     Historia e identidad

  2025-08-12       La corona invisible: repúblicas monárquicas en Hispanoamérica   Sociedad y poder
  ---------------------------------------------------------------------------------------------------------

### Procedimiento

1.  Inventariar los archivos Markdown reales, slugs, imágenes y rutas publicadas del portafolio.
2.  Copiar los seis archivos y sus imágenes al nuevo repositorio.
3.  Adaptar únicamente metadatos, rutas y estructura técnica necesarios.
4.  Actualizar referencias cruzadas entre artículos para que funcionen bajo la nueva ruta base.
5.  Comparar los cuerpos de los artículos antes y después de la migración.
6.  Revisar visualmente citas, imágenes, enlaces y fechas.
7.  Registrar por separado posibles correcciones ortográficas y citas pendientes de verificación; no aplicarlas automáticamente.
8.  Publicar el nuevo sitio antes de retirar el blog original.
9.  Mantener páginas de redirección estáticas en las antiguas URLs con enlace visible y canonical al nuevo destino. GitHub Pages no permite configurar redirecciones HTTP 301 arbitrarias; no presentarlas como tales.
10. Retirar las publicaciones duplicadas del listado del portafolio tras comprobar el nuevo sitio.

## 8. Vinculación entre proyectos

-   Portafolio: sustituir el enlace interno Blog por un enlace a En el camino, identificado como proyecto editorial personal.
-   En el camino: incluir un enlace discreto al portafolio en Sobre el proyecto y en el pie de página.
-   Mantener diseños, repositorios, despliegues y contenidos independientes.
-   No incorporar el blog como iframe ni duplicar artículos completos.

## 9. SEO, accesibilidad y rendimiento

-   Título y descripción únicos por página; URL canonical absoluta.
-   Open Graph, imágenes sociales y metadatos de artículo.
-   Sitemap y RSS con URLs correctas bajo la ruta base.
-   HTML semántico, jerarquía de encabezados, textos alternativos y contraste adecuado.
-   Imágenes optimizadas, carga diferida cuando corresponda y fuentes con licencias verificadas.
-   Página 404 con navegación funcional.
-   Sin analítica ni cookies de seguimiento por defecto.

## 10. Fases de implementación

### Fase 1 --- Inicialización

-   [ ] Crear repositorio `en-el-camino`.
-   [ ] Inicializar Astro con TypeScript y Git.
-   [ ] Configurar scripts de desarrollo, compilación y validación.
-   [ ] Crear README y AGENTS.md.
-   [ ] Configurar GitHub Actions y Pages.

### Fase 2 --- Diseño y estructura

-   [ ] Implementar tokens de diseño, tipografía y layouts.
-   [ ] Crear navegación, portada, archivo y página Sobre el proyecto.
-   [ ] Implementar plantilla de ensayo y componentes editoriales.
-   [ ] Validar diseño en móvil y escritorio.

### Fase 3 --- Contenido

-   [ ] Definir esquema de Content Collections.
-   [ ] Migrar seis ensayos, imágenes y metadatos.
-   [ ] Implementar categorías, etiquetas y artículos relacionados.
-   [ ] Verificar enlaces internos y preservación de los textos.

### Fase 4 --- Calidad y publicación

-   [ ] Implementar SEO, sitemap, RSS y página 404.
-   [ ] Ejecutar pruebas automatizadas y manuales.
-   [ ] Desplegar desde la rama principal mediante GitHub Actions.
-   [ ] Verificar todas las rutas en la URL pública.

### Fase 5 --- Integración con el portafolio

-   [ ] Actualizar navegación del portafolio.
-   [ ] Crear enlaces recíprocos.
-   [ ] Implementar páginas de redirección para URLs antiguas.
-   [ ] Eliminar duplicados solo después de verificar la migración.

## 11. Plan de pruebas y criterios de aceptación

  ---------------------------------------------------------------------------------------------------------
  ID             Prueba                           Resultado esperado
  -------------- -------------------------------- ---------------------------------------------------------
  P01            Compilación y chequeo de tipos   Sin errores

  P02            Inventario de contenido          Seis ensayos publicados con fechas originales

  P03            Integridad de textos             Cuerpos preservados salvo cambios técnicos aprobados

  P04            Rutas y recursos                 Sin enlaces ni imágenes rotos bajo `/en-el-camino/`

  P05            Navegación cruzada               Ambos sitios enlazan correctamente entre sí

  P06            URLs antiguas                    Cada artículo antiguo conduce a su equivalente nuevo

  P07            Responsive                       Lectura sin desbordamientos a 320, 768 y 1440 px

  P08            Accesibilidad                    Navegación por teclado, foco visible y contraste AA

  P09            SEO y RSS                        Canonical, sitemap y RSS apuntan a las URLs publicadas

  P10            Despliegue                       Workflow exitoso y sitio público funcional

  P11            Independencia                    Cambios en el blog no requieren desplegar el portafolio

  P12            Borradores                       Los borradores no aparecen en páginas públicas ni RSS
  ---------------------------------------------------------------------------------------------------------

### Pruebas adicionales de amplitud editorial

-   P13: un artículo exclusivamente técnico se publica y renderiza correctamente, incluyendo bloques de código y enlaces externos.
-   P14: un ensayo interdisciplinario aparece en todas sus categorías sin duplicar su URL canónica.
-   P15: una nueva categoría se incorpora al índice sin modificar plantillas ni romper enlaces anteriores.
-   P16: un borrador sobre IA y desarrollo no aparece en el sitio publicado, RSS ni índices.

Usar `astro check`, el script de build y, si se incorpora, Playwright para recorridos de navegación y axe para comprobaciones de accesibilidad. Complementar las herramientas automáticas con revisión manual. No declarar pruebas superadas sin ejecutarlas.

## 12. Convenciones para el agente de programación

-   Trabajar por fases y evitar cambios no relacionados.
-   No modificar los argumentos, opiniones ni estilo de los ensayos sin aprobación.
-   No eliminar el blog original antes de validar el nuevo despliegue.
-   Utilizar Conventional Commits en español, con asunto descriptivo y cuerpo explicativo.
-   Documentar comandos, decisiones, limitaciones y pruebas ejecutadas.
-   No introducir servicios de pago ni dependencias innecesarias.

Ejemplo de commit:

``` text
feat(blog): implementar la plantilla editorial de ensayos

Añade una estructura de lectura responsive y componentes para citas,
metadatos y publicaciones relacionadas.
```

## 13. Evolución futura (fuera del MVP)

Búsqueda local, series de ensayos, bibliografía estructurada, suscripción por correo, dominio propio y posible recopilación de textos en formato libro. Evaluar cada funcionalidad según su utilidad editorial antes de implementarla.

## 14. Alcance y limitaciones de este plan

El inventario editorial se basa en los seis artículos del archivo `blog-completo.txt`. La paleta, tipografías, rutas, categorías y estructura técnica son propuestas de implementación, no características verificadas del repositorio actual. No se han inspeccionado los archivos fuente originales, las imágenes ni las URLs antiguas; deben inventariarse en la fase de migración. Tampoco se han verificado las citas filosóficas ni las afirmaciones históricas. Este documento no crea repositorios, despliega sitios ni ejecuta pruebas: define el trabajo y sus criterios de aceptación.
