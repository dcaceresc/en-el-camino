# Pruebas

Comandos:

```bash
npm test          # construye el sitio y ejecuta toda la suite sobre dist/
npx astro check   # comprobación de tipos y plantillas
npm run build     # construcción estática
```

La suite no necesita navegador ni servicios externos: se ejecuta con el runner
integrado de Node sobre la salida construida (`dist/`) y sobre la lógica
editorial pura de `src/lib/editorial.ts`.

- `editorial.test.mjs` — reglas sin dependencias de Astro: fechas en español,
  identificadores de categoría, exclusión de borradores, orden por fecha,
  categorías derivadas y lecturas relacionadas.
- `site.test.mjs` — criterios de aceptación del plan comprobados contra el HTML
  construido: rutas y fechas de los seis ensayos, integridad de los textos,
  referencias internas, canonical, sitemap, RSS, accesibilidad estructural,
  independencia respecto del portafolio y ausencia de duplicados.

## Cobertura de los criterios del plan

| ID | Estado | Cómo se comprueba |
| --- | --- | --- |
| P01 | Automática | `npx astro check` y `npm run build` sin errores |
| P02 | Automática | seis páginas de ensayo con `datetime` original |
| P03 | Automática | comparación por secuencia de palabras de cada bloque de cada ensayo |
| P04 | Automática | todas las referencias bajo `/en-el-camino/` resuelven a un archivo construido |
| P05 | Automática | enlaces recíprocos con el portafolio y ausencia de cuerpos completos fuera de su página |
| P06 | Automática | los identificadores migrados conservan el slug original |
| P07 | Manual | lectura a 320, 768 y 1440 px; tokens fluidos (`clamp`) y columna de lectura acotada |
| P08 | Mixta | estructura, foco y textos alternativos automáticos; contraste AA verificado a mano |
| P09 | Automática | canonical, sitemap y RSS apuntan a URLs existentes bajo la ruta base |
| P10 | Manual | el despliegue lo decide el usuario; el workflow se revisa, no se ejecuta aquí |
| P11 | Automática | ninguna ruta interna escapa de la ruta base ni apunta al blog retirado |
| P12 | Automática | ningún ensayo marcado como borrador genera página |
| P13 | Verificada a mano | con un ensayo técnico temporal: resaltado de código, tablas y enlaces externos |
| P14 | Automática | un único canonical por ensayo y presencia en todas sus categorías |
| P15 | Automática | el índice de categorías se deriva de los metadatos, sin listas fijas |
| P16 | Verificada a mano | un borrador temporal no apareció en el sitio, los índices ni el RSS |

P13 y P16 se comprueban con contenido temporal que no se conserva en el
repositorio: el plan prohíbe publicar automáticamente el borrador conceptual y
no autoriza inventar ensayos técnicos para el sitio.
