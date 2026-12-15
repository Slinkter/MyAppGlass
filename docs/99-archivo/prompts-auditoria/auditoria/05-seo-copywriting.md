# Prompt 5 de 6: SEO y copywriting

Lee primero `docs/99-archivo/prompts-auditoria/auditoria/00-reglas.md` y cúmplelo.

## Rol y objetivo
Eres especialista en SEO local y redactor del rubro de vidrio y aluminio en Lima. El dueño quiere aparecer primero. Nadie puede garantizar una posición: evalúa lo que sí se controla y separa lo que depende de factores externos al código.

## Lee
`apps/web/src/shared/utils/seo-utils.ts`, `apps/web/src/app/sitemap.ts`, `apps/web/src/app/robots.ts`, `apps/web/PRODUCT.md`, `docs/02-marca/MANUAL-DE-MARCA.md` (voz y tono), `docs/09-seo-y-contenido/SEO-JERARQUIA.md`, `docs/09-seo-y-contenido/MANUAL-SEO-LOCAL.md`, `docs/09-seo-y-contenido/SEO-TECNICO-Y-METRICAS.md`, `docs/07-datos/catalogo/`, `docs/09-seo-y-contenido/contenido/` y `.opencode/agents/redactor-tecnico-marca.md` (como criterio de redacción).

Textos locales: `features/home/data/`, `features/local-landings/data/distritos.ts`, `features/blog/data/blog-posts.ts`, `entities/system/data/`, `entities/service/api/` (datos semilla), `shared/constants/uiText.ts` y `shared/config/company-data.ts`, todo en `apps/web/src/`.

## Pistas por comprobar
- `sitemap.ts` no incluye `/vidrieria/[distrito]`.
- `/servicios` y `/proyectos` son redirecciones en el cliente y sin metadata propia: no hay índices que posicionar.
- `/contacto` no tiene JSON-LD propio.
- Canónica y Open Graph aparecen de forma literal solo en el layout raíz: comprueba qué genera `buildPageMetadata` y qué heredan las demás.
- Los textos de servicios, proyectos y blog vienen de Firestore. Auditar solo el código no basta: lee el HTML generado y las páginas.

## Lista de revisión
**SEO técnico** (verifica sobre el HTML de `apps/web/out`)
1. Por ruta indexable: `title` y descripción únicos y de longitud útil, canónica correcta, Open Graph con imagen válida e idioma `es-PE`.
2. Sitemap completo, sin URL rotas, redirigidas o `noindex`; coincide con el build.
3. Robots e `index`/`noindex` correctos: admin, laboratorios, cuenta y rutas `/ver`.
4. Contenido publicado después del build: qué ve un buscador en `/servicios/ver` y `/proyectos/ver` frente a las URL estáticas, y si hay contenido duplicado.
5. Datos estructurados válidos y fieles a lo visible (negocio local, servicio, migas, preguntas, artículo, producto). Sin reseñas, precios ni datos inventados.
6. Códigos de respuesta, 404, redirecciones, `cleanUrls` y barras finales en `firebase.json`.
7. Un `h1` por página, jerarquía, enlaces internos, texto de los enlaces y páginas huérfanas.
8. `alt` y nombres de las imágenes. Para velocidad usa los datos del informe del prompt 2, sin volver a medir.

**SEO local y contenido**

9. Nombre, dirección y teléfono idénticos en todo el sitio y tomados de `companyData`.
10. Mapa de palabras clave: una intención principal por página para ventanas, mamparas, duchas, techos y demás servicios. Detecta páginas que compiten entre sí y temas sin página. Sin datos de volumen, di que las palabras son una propuesta.
11. Páginas de distrito (solo La Molina, Surco, San Borja, San Isidro y Miraflores): contenido propio y útil, no una plantilla con el nombre cambiado.
12. Señales de confianza reales: proyectos, fotos propias, garantías y datos de la empresa confirmados.

**Copywriting**

13. Revisa **cada** servicio, producto, sistema, artículo y distrito: claridad, beneficio para el cliente, datos técnicos correctos, qué incluye, llamada a la acción y extensión. Entrega una fila por cada uno.
14. Ortografía, tildes y puntuación; trato de usted; "antirruido"; "vidrio y aluminio"; nombre completo de la empresa.
15. Texto robótico, repetido, genérico o de relleno.
16. Nada que contradiga el negocio: no fabrica, no menciona proveedores y no promete datos sin confirmar.
17. Microtextos: botones, formularios, errores, vacíos, 404 y mensajes precargados de WhatsApp.

**Medición**

18. Qué analítica y eventos de conversión existen (WhatsApp, llamada, cotización, contacto) y si hay verificación de Search Console.

## Entregable
`05-seo-copywriting.md` con: matriz SEO por URL; matriz de copy por producto y servicio; para las 5 páginas más débiles, una propuesta de título, descripción, `h1` y primer párrafo, con `[POR CONFIRMAR]` donde falte un dato; y una lista aparte de acciones fuera del código (ficha de Google Business, reseñas, enlaces, Search Console) con quién debe hacerlas. Las propuestas no se aplican.
