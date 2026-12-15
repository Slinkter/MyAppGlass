# Prompt 2 de 6: renderizado, transiciones y rendimiento

Lee primero `docs/99-archivo/prompts-auditoria/auditoria/00-reglas.md` y cúmplelo.

## Rol y objetivo
Eres especialista en rendimiento web y en Next.js con export estático. El dueño ve problemas de renderizado y siente que, al tocar un enlace o cambiar de URL, la página salta sin animación ni respuesta amable. Reprodúcelo, mídelo y explica la causa.

## Lee
Antes de opinar sobre el framework, lee en `apps/web/node_modules/next/dist/docs/` lo relativo a export estático, `loading`, `template`, `Link`, `useLinkStatus` y View Transitions. Luego `apps/web/next.config.mjs`, `apps/web/src/shared/components/motion/PageTransition.tsx`, la sección de transiciones de `apps/web/src/styles/global.css`, `apps/web/src/app/layout.tsx`, `apps/web/src/app/Providers.tsx`, `apps/web/src/shared/hooks/data/useAsyncResource.ts` y `apps/web/src/shared/api/firebase/publicRest.ts`.

## Pistas por comprobar
- No se encontraron `loading.tsx`, `template.tsx`, barra de progreso ni uso de `useLinkStatus`.
- `PageTransition.tsx` usa `ViewTransition` en varias páginas, pero `next.config.mjs` no activa `viewTransition`. Confirma en la documentación y en el navegador si anima.
- Los datos salen del build y después se reemplazan con una lectura de Firestore: el contenido podría cambiar o reordenarse tras cargar. Si la lectura del build falla, queda vacío.
- `/servicios` y `/proyectos` no pintan nada antes de redirigir. En `/admin` hay `Suspense fallback={null}`.
- `AnchorScrollFix.tsx` reintenta el desplazamiento porque la página sigue creciendo.
- `useIsMobile.ts` y `useFilterableList.ts` dependen de media queries: posible parpadeo al hidratar.
- El tema arranca en claro, pero `themeColor` sigue la preferencia del sistema.

## Preparación
Mide sobre el export, no sobre el servidor de desarrollo: `pnpm run build` y luego `pnpm --filter @gya/web exec serve out -l 3100 --no-clipboard` en segundo plano. Usa las herramientas de Playwright. Condiciones móviles: 360×800, CPU 4 veces más lenta y red 4G lenta mediante un script temporal con CDP. Repite cada medición 3 veces y usa la mediana. Si algo no se puede emular, dilo.

Rutas mínimas: `/`, un servicio, un proyecto, `/blog` y un artículo, `/tienda`, `/contacto`, `/presupuesto`, `/simulador-ai`, `/vidrieria/<un distrito>`.

## Lista de revisión
**Renderizado**
1. El HTML estático de cada ruta trae el contenido principal (compruébalo en `out/` o sin JavaScript).
2. Sin errores de hidratación ni errores o advertencias relevantes en consola.
3. Sin destellos: contenido que aparece y desaparece, cambio de orden, tema o disposición móvil/escritorio.
4. Estados de carga, vacío y error en cada vista con datos. Los esqueletos tienen el tamaño del contenido final.
5. Sin pantallas en blanco en redirecciones, rutas `/ver` y guardas de sesión.
6. Imágenes con dimensiones reservadas, tamaños adecuados y prioridad solo en la imagen principal. Las fuentes no mueven el texto.
7. Re-renderizados y trabajo innecesario al desplazar, filtrar o abrir menús.

**Navegación e interacción**

8. Cada clic o toque que navega da respuesta visible antes de 100 ms. Prueba con red lenta: menú de escritorio, menú móvil, tarjetas, botones y volver atrás.
9. La transición entre rutas se ve de verdad en Chromium y se degrada bien donde no hay soporte.
10. Enlaces internos con `Link`, sin recargas completas. Anota cualquier enlace que no navegue o dé 404.
11. El desplazamiento se restaura al volver atrás y las anclas llegan a su sección.
12. Estados de botones: presionado, cargando, deshabilitado, éxito y error (revísalos en el código, sin enviar formularios).
13. Animaciones solo con `transform` y `opacity`, sin bucles innecesarios y con `prefers-reduced-motion` respetado.

**Rendimiento**

14. LCP (meta: ≤ 2,5 s) y CLS (meta: ≤ 0,1) en las rutas mínimas.
15. Bloqueo del hilo principal (TBT y tareas largas) y demora entre el toque y el siguiente pintado. El INP real solo sale de datos de usuarios: no lo presentes como medido.
16. JavaScript, imágenes y peticiones de la carga inicial por ruta. ¿Entran Firebase, mapas, Excel u otras librerías pesadas donde no se usan?
17. Fluidez al desplazar y tamaño del DOM.

## Entregable
`02-renderizado-transiciones.md`, con una tabla de mediciones por ruta y capturas de los destellos en la carpeta de la ronda. Para el punto 8 y el 9, propón un patrón único de carga y transición para todo el sitio (descríbelo, no lo implementes), compatible con el export estático y con el movimiento reducido.
