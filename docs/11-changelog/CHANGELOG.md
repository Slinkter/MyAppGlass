# Changelog

All notable changes to this project will be documented in this file.

## [2026-12-25] - Rendimiento web, mantenimiento y correcciones en Inventario `/admin`

### Fixed

- **Inventario `/admin` — fotos 404 en `/images/products/`:** limpiadas las 6 rutas locales inexistentes en `initialProducts.ts`, añadido saneamiento en lectura (`parseProductDoc` en `productService.ts`) para ignorar rutas heredadas `/images/products/...` ya sembradas en Firestore, y fallback con `onError` en `ImageUploadPreview.tsx`.
- **Modal «Editar producto» desbordado a `1568×737`:** `AdminDialog.tsx` ahora usa `scrollBehavior="inside"`, `maxH="calc(100dvh - var(--chakra-spacing-8))"`, `overflow="hidden"` y scroll interno en `DialogBody` (incluido el wrapper `<form>`), y `CreateProductModal.tsx` acota `ImageUploadZone` con `maxH="56"`.
- **Warning de motor Node en `pnpm` (`apps/functions/package.json`):** `engines.node` actualizado de `"22"` a `">=22"` para eliminar `[WARN] Unsupported engine` en Node 26 local sin alterar el runtime de despliegue (`firebase.json` fija `"runtime": "nodejs22"` y `esbuild` usa `--target=node22`).

### Changed

- **Aislamiento de providers y diferimiento (`1e64ebee`, `2631f1d2`, `b0195a50`):**
  - `OrderDraftProvider` movido a `admin/layout.tsx`, `ErrorLogPanel` cargado dinámicamente y `AuthProvider` sacado de `Providers.tsx` hacia `admin/layout.tsx`, `auth/page.tsx` y `mi-cuenta/page.tsx`.
  - Repositorios Firestore (`blogService.ts`, `usePublishedSystems.ts`) cargados vía `import()` dinámico e imports directos de `@/entities/system` en vistas de servicios (**−673 KB** en `/servicios/[slug]` y **−629 KB** en `/blog/[slug]`).
  - Mapa y lightbox de proyecto diferidos en `ProjectDetailView.tsx` y `fetchPriority="high"` + `decoding="async"` en `ProjectGalleryStage.tsx`.
- **Calidad y dependencias (`b651852c`, `e3512b27`):** refactorización de complejidad y duplicación según `react-doctor` (`ServiceHeroStage`, `BudgetDetailScreen`, `BlogPostFormModal`, `ImageUploadZone`, `ProjectDetailView`) y actualización de paquetes seguros + Vitest 5.
- **SOLID, Clean Code y eficiencia `O(n)`:**
  - `QuoteSheet.tsx`, `budgetStats.ts` y `groupBySupplier.ts` optimizados a una sola pasada (`O(n)` con `Map` / offsets precalculados).
  - `BudgetActionsCard.tsx` simplificado (subcomponentes `BudgetStatusTransitionButtons` y `BudgetServerPdfSection`; `react-doctor --scope changed`: 0 avisos).
  - Limpiados los 25 avisos de Oxlint (`no-explicit-any` y `no-unused-vars`) en `apps/functions` (`idGenerator`, `storageAdapter`, `errorMapper`, `presupuestoService`, `presupuestoPdf`, `captcha`): **0 errores y 0 avisos** en todo el monorepo.
- **CI (`.github/workflows/`):** job `rules` separado a `rules.yml` con filtro por rutas (`firestore.rules`, `storage.rules`, `tests/rules/**`, `firebase.json`), `pnpm audit` informativo y todos los workflows alineados a Node 24 LTS.

### Verified

- **Core Web Vitals móvil (360×800, CPU 4x) sobre `apps/web/out`:** `/`, `/servicios/ventana`, `/proyectos/14`, `/blog/vidrieria-en-la-molina-guia` y `/vidrieria/la-molina` con **CLS = 0**, **LCP entre 604 ms y 2388 ms** (`< 2.5 s`), **0 llamadas de red a Firebase**, **0 errores 404** y **0 errores de consola**.
- **`react-doctor --scope changed`:** **93 / 100** (0 errores, 0 avisos de rendimiento); tests de productos/inventario (14/14), `typecheck`, `lint` y `build` (86/86 páginas) en verde.

## [2026-12-22] - Functions y reglas de Firestore en producción

### Deployed

- El dueño desplegó functions y reglas de Firestore. Comprobado: las reglas publicadas exigen el claim `role: 'admin'` y solo el admin puede crear `presupuestos_solicitados` y avanzar su contador. La cuenta admin ya tenía el claim.
- CI en verde en `7b61ce8b`, incluido el job de reglas.

## [2026-12-22] - Reorganización de `docs/`

### Changed

- Planes ya ejecutados fuera de `10-planes/`, a `99-archivo/planes-cerrados/`: `tareas.md` (notas del dueño que dieron origen al cotizador), `plan-correcciones-ux-navegacion` (100 % completado), `plan-trabajo-crm-y-diseno-gemini` (CRUD de servicios y proyectos ya hecho), `informe-tecnico-cotizador-2026-11-12` (fases 0 a 7 completadas) y `reporte-estado-2026-11-11`.
- `docs/gya/presupuestos/corpus.jsonl` movido a `06-presupuestos/corpus/`; se eliminó la carpeta `docs/gya/`, que era de antes de la reforma.
- `07-datos/README-gya.md` pasó a `07-datos/README.md` con rutas y estado actuales (manual de marca v2).
- `docs/README.md`: índice actualizado a las carpetas reales.
- Referencias corregidas en `dashboard-proveedores/`, `cotizador-presupuesto/` y `.claude/agents/copy-vidrieria.md` (esta última apuntaba a `docs/claude/` y `docs/marca/`, que ya no existen).

## [2026-12-22] - Job de reglas en CI y revisión de pendientes

### Fixed

- `.github/workflows/ci.yml`, job `Firestore & Storage Rules`: fallaba porque `firebase-tools@latest` (16) exige Java 25 y se instalaba Java 21. Ahora usa Java 25, Node 24 y `firebase-tools@16.0.1` fijado. Las pruebas de reglas pasan en local (93/93 y smoke, con `firebase-tools` 15.38.1 y Java 21); falta verlo en GitHub.

### Verified

- Hosting desplegado: `/vidrieria/surco` y `/vidrieria/san-borja` responden 301 a `/vidrieria/la-molina`.

## [2026-12-21] - Cierre de pendientes técnicos pre-merge (`feat/dark-titanium-ux-polish`)

Rama `feat/dark-titanium-ux-polish`, verificado con `typegen`, `typecheck`, `lint`, `vitest` (`budget-sheet-sin-medidas.test.ts`, 9/9) y `build` (81/81 páginas).

### Changed

- **UX-12 (listas de servicios unificadas):** fuente única `FEATURED_SERVICE_SLUGS` / `FEATURED_SERVICE_NAV_ITEMS` en `shared/config/navItems.ts` compartida por `ServicesAccordion.tsx` (menú móvil) y `Footer.tsx`, alineada al orden canónico de `OFFICIAL_SERVICE_SLUGS`.
- **Home móvil (`HomeView.tsx`):** secciones bajo el pliegue (`ProjectsList`, `ClientsSection`, `StoreSection`) cargadas con `next/dynamic` (conservando SSR en export estático) y `content-visibility: auto` + `contain-intrinsic-size` en las secciones secundarias.
- **Hoja web de presupuesto (`BudgetSheetPage1.tsx`, `SheetParts.tsx`):** `ResizeObserver` sobre Hoja 1 calcula cuántas páginas A4 ocupa (`Hoja 1–N de M` si excede 1 A4) y desplaza automáticamente la numeración de las hojas de anexo.
- **Optimización de componentes:** `ProjectCarousel` (`React.memo` y estilos estáticos precalculados), `ProjectDetail` (galería deduplicada O(n) con `useMemo`/`Set` y callbacks estables), `OrderDraftContext` (totales en una sola pasada `useMemo` y callbacks `addItem`/`submitOrder` estables vía ref sincronizado en `useEffect`), y `PrototypeTimeline` (`React.memo`, agrupación O(P) con `Map` y `toggleMap` estable).
- **Recetas del tema (`field.recipe.ts`, `badge.recipe.ts`):** retiradas variantes `studio*` sin uso y unificados los alias `state*` de `Badge` sobre las definiciones `chip*`.
- **CI (`.github/workflows/ci.yml`):** añadidos el job `rules` (pruebas de reglas de Firestore y Storage con emuladores) y el job opcional `e2e` con Playwright (`workflow_dispatch` con `run_e2e: true`).

### Verified

- `UX-16` (`alt` en tarjetas de proyectos) y desglose de IGV en cotizador (`QuoteTotalsPanel.tsx` / `QuoteSummaryCard.tsx`) confirmados ya implementados.

## [2026-12-21] - Auditoría y pulido de `/design-system` y Titanio Oscuro

Rama `feat/dark-titanium-ux-polish`, sin publicar. Registro completo en `docs/12-auditorias/2026-12-21-design-system-audit.md`.

### Fixed

- `QuoteSheet.tsx` (componente real compartido): corregidos tres usos de `color="text.heading"` sobre papel blanco (`Heading`, encabezado de partida y `TOTAL`) a `sheet.navy` / `sheet.ink` para eliminar texto invisible en modo Titanio Oscuro.
- `AuraDesktopNav.tsx` y `NavigationShowcase.tsx` / `NavbarVariants.tsx`: añadido fondo de respaldo SSR (`bg={isActive && !pill ? "text.heading" : undefined}`) y `overflowX="auto"` / `minW="0"` en contenedores de vista previa para eliminar desborde horizontal en 360 px.
- `BrandModulesV2Showcase.tsx`: palabra `PRESUPUESTO` cambiada de `brand.coral` (`2,51:1` sobre azul hielo) a `accent.coralText` (`>= 4,5:1` en claro y oscuro).
- `GalleryShowcase.tsx`: fondo `brand.ink` y velo `overlay.strong` en `MosaicCell` para contraste sólido de leyendas blancas sobre foto o carga inicial.

### Changed

- `TokensSection.tsx` y `BrandSection.tsx`: migración completa de la documentación v1 (`#111111`) a marca v2 (**Marino `#0B1F4B`**, **Azul hielo `#DCEBF5`**, **Coral `#FF5A5F`** con texto `accent.onCoral` `5,2:1`) y **Titanio Oscuro** (`#0D0E11` / `#14161A` / `#1C1F24` / `#2B3038` / `#6B7787`). Retirada la mención no confirmada `50 %` de ruido en `BrandSection`.
- `NavSection.tsx`: razón social desde `companyData.razonSocial`, retirada la promoción pública de `"Cotizador de presupuestos"`, alineado `SitelinksFooter` a Titanio Oscuro y redacción actualizada a marino.
- `ImageRevealShowcase.tsx`, `EditorialCardsShowcase.tsx`, `FormStatesSection.tsx`, `HeroSection.tsx`, `LandingsSection.tsx` y `MobileUxSection.tsx`: ejemplos de cobertura actualizados a **Solo La Molina** (obras reales entregadas como Palmer — Breña conservadas), plazo `12 días hábiles` y redacción de marca v2.

## [2026-12-21] - Fotos servidas desde el hosting

Rama `feat/imagenes-locales`, sin publicar. No se borró ni modificó nada en Firebase.

### Changed

- 148 fotos en `apps/web/public/images/opt` (miniatura, celular y escritorio en WebP, 18,6 MB), generadas por `scripts/imagenes-locales.mjs`.
- El cargador de imágenes usa la copia local; si la foto es nueva o se volvió a subir (cambia el token), usa Storage.
- Miniatura borrosa mientras carga, y precargas sin Storage.

## [2026-12-21] - Preparación para optimizar imágenes

Sin cambios en el sitio ni en Firebase.

### Added

- `docs/09-seo-y-contenido/optimizacion-imagenes/`: inventario de 148 imágenes en uso, copia local de originales (fuera de git) y encargo para `agy`.
- `scripts/recortar-imagenes.mjs`: versiones de escritorio (4:3) y celular (4:5) en WebP sin cortar el producto y sin IA generativa.

## [2026-12-21] - Página de servicio menos cargada

Rama `feat/ux-servicio-ventana`, sin publicar; pendiente de revisión del dueño. Afecta a todas las páginas de servicio. Verificado con typecheck, lint, pruebas de servicios y navegador (`ventana` a 360 px: de 5866 a 4596 px; `mampara` sin desborde).

### Changed

- Una sola ficha del sistema: usos y especificaciones en tres grupos; sin las 4 tarjetas resumen ni los 4 datos bajo la foto.
- WhatsApp: "Cotizar {sistema}" arriba y la banda final; se quitó "Cotizar estas medidas".
- Cabecera sin repeticiones: un título "{servicio} {sistema}", selector sobre la foto, y descripción y "Cotizar por WhatsApp" debajo; la ficha se titula "Ficha técnica".
- Fundido al cambiar de sistema (sin efecto con movimiento reducido) y precarga de la foto de los sistemas vecinos.
- Las franjas de la galería usan la misma foto desenfocada; miniaturas enteras sobre fondo oscuro y sin zoom de entrada.
- Galería en 4:3 con la foto entera (sin recorte); miniaturas debajo en tablet y a la derecha desde 1024 px.
- El plano de medidas ya no se muestra; queda guardado en `ServicePlanExplorer.tsx` (pedido del dueño, no borrar).
- Ventana: vidrio, colores de aluminio, seguros, felpa, garrucha simple y arenado con íconos SVG, texto propio para el sistema Nova y detalle técnico plegado.
- Foto a todo el ancho en celular, más separación entre secciones, títulos mayores, selector con `variant="pill"` y campos con `variant="field"`.

## [2026-12-21] - Depuración de pendientes

Se retiran de `PENDIENTES.md` los ítems ya cerrados.

### Cerrado

- Redirects 301 de `/vidrieria/{surco,san-borja,san-isidro,miraflores}` en `firebase.json`, dentro de `hosting` (falta desplegar).
- Rama `chore/jornada-2026-12-19` y migración a TS 7 / Next 16.5 / Oxlint ya en `main`.
- `/servicios` y `/proyectos` en el sitemap; el token de `storageAdapter.uploadPdf` se queda.
- Módulo de presupuestos formales probado en el emulador; modales del admin unificados; `entities/quote` → `entities/window` sin ciclo; casts `as never` retirados.
- Archivos kebab-case de `apps/web/src` renombrados (queda `not-found.tsx`, nombre que exige Next.js).
- Cotizador Ventana Nova, fases 0 a 7 (2026-11-12).

## [2026-12-21] - Garantía, vigencia y plazo de instalación

Decisiones del dueño. Verificado con typecheck, lint y build.

### Changed

- Políticas de la empresa: garantía de 3 meses (antes 6 y 12), validez de 24 horas (antes 5 días y 30 días) e instalación en 12 días hábiles (antes 4 a 15).
- Hoja Nova y nota por defecto de `ecommerce-schemas.ts`: vigencia de 24 horas, sin "15 días".
- Confirmado: los precios de `productos` incluyen IGV (ya era así en el código) y `/presupuesto` queda solo para admin.

## [2026-12-21] - Aviso crítico de `vite`

Verificado con typecheck, lint y build.

### Security

- `vite` pasa de 8.2.1 a 8.4.4 con un `override` en `pnpm-workspace.yaml`. `pnpm audit --audit-level critical` ya no reporta críticos (quedan 13 altos, 20 moderados y 4 bajos).

## [2026-12-19] - TypeScript 7.1.2

Rama `chore/typescript-7-1`. Verificado con typecheck, lint, build (81 páginas), `check-naming` y el bundle de functions.

### Changed

- TypeScript pasa de 7.0.2 a **7.1.2** (rango `^7.1.2`) en los cuatro `package.json` (raíz, `apps/web`, `apps/functions` y `packages/shared`). Es una subida menor dentro de TS 7. La 7.1.2 es la única 7.1 estable; no se usó el canal `next` (7.2.0-dev).
- Según el anuncio oficial, los únicos cambios de comportamiento son los tipos DOM de `lib.d.ts` y los tipos condicionales distributivos. El repo no tiene tipos condicionales con genéricos y el typecheck pasa con 0 errores.
- Efecto secundario en `pnpm-lock.yaml`: `@types/node` 25.6.0 se unificó con la 26.6.12 que ya usaba `apps/functions`, para `vite` y `vitest`.

### Verified

- `typecheck` sin errores en los tres paquetes: unos 1,5 s con caché incremental caliente y 5,7 s en frío (no hay medición en frío con 7.0.2 para comparar).

### Pendiente

- `pnpm audit --audit-level critical` reporta 44 hallazgos (1 crítico, en `vite` vía `vitest` y `@testing-library/jest-dom`). Es idéntico antes y después de esta actualización, así que no lo causó ni lo resuelve. CI corre ese `audit`.

## [2026-12-19] - Rendimiento, movimiento, superficies, registro de errores y entorno local

Commit `0359f4ac` en la rama `chore/jornada-2026-12-19`. Verificado con typecheck, lint, build y Playwright.

### Changed

- `/servicios` y `/proyectos` renderizan su sección; ya no redirigen a anclas del home. Medido a 360 px con CPU 4x (mediana de 3 ejecuciones; medición ruidosa): CLS de `/servicios` de 0,10 a 0; CLS de `/proyectos` de 0,131 a 0,016; LCP de `/proyectos` de 5432 a 2708 ms. La home no cambió (LCP ~3 s, TBT 1,0-1,3 s).
- Un solo `IntersectionObserver` compartido; `scroll-margin` en las anclas; `AnchorScrollFix` corrige el desplazamiento una sola vez.
- Movimiento (escala al pulsar y movimiento reducido) en el card del mapa y en `MediaCard`. Verificado en navegador, salvo la tarjeta de obra del mapa (sin API key de Google Maps no abre).
- Se quitó el desenfoque (`backdrop-filter`) invisible de 16 superficies opacas, donde no aportaba nada visible.

### Added

- Registro de errores del navegador: con `?debug=1` aparece el panel y con `?debug=0` se oculta. Incluye un botón para copiar los errores. Archivos: `shared/lib/debug/errorLog.ts` y `shared/components/debug/ErrorLogPanel.tsx`, montado en `app/Providers.tsx`.

### Fixed

- `next.config.mjs` carga los `.env` de la raíz del monorepo y pasa las `NEXT_PUBLIC_*` con `env`. En local, la clave de Google Maps y la de reCAPTCHA llegaban vacías: el mapa mostraba "Google Maps API Key no configurada" y las functions habrían rechazado los formularios. Producción no estaba afectada: se verificó que el sitio publicado tiene ambas claves.
- UX-15 cerrado (el dueño decidió mostrar el nombre del cliente). UX-06 cerrado en local.

### Verified

- Recorrido completo de presupuestos formales en el emulador, sin bugs: correlativo, totales calculados en el servidor, estados, etapas, PDF en Storage y `permission-denied` sin claim de admin.
- Typecheck, lint, build y Playwright sin errores en el commit `0359f4ac`.

### Pendiente

- `storageAdapter.uploadPdf` crea un token de descarga que no se usa (toca `apps/functions`).
- Descarga del PDF contra Storage real, sin verificar.
- Superficies con desenfoque: paneles del mapa al 88 %, navbar al 70 % y `glass.ts`, pendientes de decisión.
- Home: LCP ~3 s y TBT 1,0-1,3 s; optimizar con aprobación (diferir secciones bajo el pliegue y fuentes; la animación del H1 requiere decisión del dueño).
- Tarjeta de obra del mapa: verificar el movimiento con la API key configurada.
- Línea duplicada de `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` en el `.env` de la raíz (la borra el dueño).
- Restricción de claves por referente HTTP en Google Cloud (lo hace el dueño).
- Etiquetas internas "ADMIN GYA" y "Administrador GYA" (decide el dueño).
- UI-07: resta el input de archivo con radio 0 y el adorno "S/." con radio 8. UI-09 a UI-11 abiertos.
- UX-12, UX-13, UX-14 y UX-16 abiertos.

## [2026-12-19] - Nombre completo, cover en Storage y cierre de hallazgos UX/UI

Commits `93b830b7`, `a7cef057`, `988525db`, `980541fa` y `01758c0a` en la rama `chore/jornada-2026-12-19`.

### Changed

- Nombre completo "Glass & Aluminum Company S.A.C." en todo el sitio, incluidos `manifest` (`name` y `short_name`) y JSON-LD, por decisión del dueño. Se quitó `alternateName` "GYA Company". Solo quedan etiquetas internas del panel ("ADMIN GYA", "Administrador GYA") y rutas de laboratorio.
- Ubicación: nuevos nombres `floatingCardSurface` y `floatingCardAnchor`; comentarios sin citas a guías externas.
- Blog: se borraron todas las cifras y normas técnicas sin ficha de proveedor, por decisión del dueño: 30 % de ahorro energético, filtro UV 99 %, bloqueo UV 98 %, "4 a 5 veces superior", Norma E.040, "cero mantenimiento" y acero AISI 304/316.
- `MediaCard`: movimiento de la tarjeta de proyecto (hover solo con puntero, escala al pulsar y movimiento reducido).
- Hallazgos de auditoría cerrados: UX-09 (autocompletado en el libro de reclamaciones), UI-06 (campo de seguimiento a todo el ancho), UI-07 (enlace de 44 px y H2 a tamaño `lg`) y UI-08 (H1 de contacto en un color). UX-17 cerrado en parte ("CONFORME A INDECOPI").

### Added

- `scripts/check-naming.mjs`: búsqueda automática que falla si aparecen "Liquid Glass", `GlassEffect`, citas "archivo.md ›" o "GYA Company". Documentada en `.claude/skills/qa-gates`.

### Fixed

- `scripts/firebase-token.cjs` encuentra firebase-tools cuando está instalado con pnpm.

### Verified

- Cover contra Storage ejecutado con autorización del dueño. Copia previa en `backups/covers-2026-12-19` (72 objetos, con `metadata.json`). Se corrió con `--solo-variantes` para no recomprimir `cover.webp`.
- Resultado: 24 de 24 portadas intactas; 48 de 48 variantes `cover-480w`/`cover-960w` con el ancho correcto; ningún objeto sin token. Cierra el pendiente de variantes 480w/960w.
- Typecheck, lint y build sin errores.

### Decided

- El nombre del cliente se muestra en las tarjetas de proyectos y en el card del mapa (por ejemplo, "GRUPO DYM CONSTRUCTORA S.A.C."), por decisión del dueño.
- Nombre corto: no se usa. El nombre de `manifest` y del JSON-LD es el completo.

### Pendiente

- Pegar en `firebase.json`, dentro de `hosting`, la clave `"redirects"` con 301 de `/vidrieria/surco`, `/vidrieria/san-borja`, `/vidrieria/san-isidro` y `/vidrieria/miraflores` hacia `/vidrieria/la-molina`. Lo hace el dueño; Claude no edita `firebase.json`.
- Resembrar en Firestore los artículos del blog ya publicados (siguen con el texto anterior). No autorizado.
- Revisión en pantalla del dueño: radios nuevos, tarjeta de proyectos, héroe oscuro y `/design-system` en modo oscuro (botones de ScrollPatterns).
- Auditorías abiertas: UX-06, UX-12 a UX-16 (UX-15 sin estado confirmado), UI-09 a UI-11 y el resto de UI-07.
- En curso, sin cerrar: movimiento del card del mapa, arreglos de rendimiento de bajo riesgo, recorrido de presupuestos formales en emulador y análisis de superficies con desenfoque.

## [2026-12-19] - Tanda final: zona, blog, plazos, contraste y seguimiento

### Changed

- Zona de trabajo: decisión del dueño, solo La Molina para trabajos pequeños. Las obras grandes de construcción (referencia de unos S/ 450.000, sin cifra en público) son la excepción. Solo existe `/vidrieria/la-molina`; `AGENTS.md` §3 actualizado. Las obras de otros distritos siguen visibles en Proyectos.
- Blog: textos de usted, sin "12 años de trayectoria" ni referencias a Indecopi, con firma de nombre completo.
- Plazo de respuesta a un cliente unificado en "24 horas hábiles".
- `CompanyPoliciesView`: vigencia del presupuesto corregida de 30 días hábiles a 24 horas.
- Contraste: el héroe de las fichas de servicio pasa a oscuro en modo oscuro; el borde de los campos sube a 3:1 con los tokens `brand.lineInput` y `border.input`; "Nova" deja de ir en coral; el captcha usa el radio de campo; `MediaCard` y `ScrollPatterns` usan `text.heading` y `text.body`. Resultado: 0 fallos de contraste en 10 rutas en modo oscuro.
- Seguimiento de solicitudes en `/contacto`: mensajes de error en español y placeholder `GYA-2026-0001`.
- JSON-LD: sin `/presupuesto` y `areaServed` solo La Molina.
- El botón flotante ya no tapa el campo Teléfono en `/contacto`.

### Removed

- Promesas sin respaldo eliminadas de los textos públicos.

### Decided

- Navbar de escritorio apagada por decisión del dueño (`SHOW_DESKTOP_NAV=false`). Queda pendiente actualizar P14.

### Pendiente

- Pegar en `firebase.json`, dentro de `hosting`, la clave `"redirects"` con 301 de `/vidrieria/surco`, `/vidrieria/san-borja`, `/vidrieria/san-isidro` y `/vidrieria/miraflores` hacia `/vidrieria/la-molina`. Sin eso dan 404. Lo hace el dueño.
- Artículos del blog ya publicados en Firestore: siguen con el texto anterior. Resembrar requiere autorización.
- Cifras `[POR CONFIRMAR]` del blog: 30 % de ahorro energético, filtro UV 99 %, bloqueo UV 98 %.
- Afirmaciones técnicas del blog por validar: "4 a 5 veces superior", Norma E.040, "cero mantenimiento", acero AISI 304/316.
- Auditorías `docs/12-auditorias/2026-12-19-*-post-cambios.md`: quedan abiertos UX-06, UX-09, UI-06, UI-07, UI-08 y los hallazgos de severidad baja.

### Verificado

- Typecheck, lint y build sin errores.

## [2026-12-19] - Radios de la app a la escala del tema

### Changed

- 195 usos de `xl`, `2xl` y `3xl` en la app migrados a `card`, `field`, `modal` o `full` según el elemento.
- Token `xl` (28 px) eliminado de `tokens/sizes.ts`.

### Pendiente

- Revisión visual del dueño con capturas antes/después, guardadas en el scratchpad de la sesión.

## [2026-12-19] - Variante `danger` de Button

### Added

- Variante `danger` de `Button`, usada en `ConfirmDialog` y `AlbumGalleryUploader`.

### Notas

- Los 57 `_hover={{` restantes, en 43 archivos, quedan como excepciones aceptadas por el dueño.

## [2026-12-19] - Moneda y tokens de marca en admin, login, simulador y toaster

### Changed

- `WebRequestsPanel`: la moneda usa `sheetSoles`, igual que la hoja A4 (`S/ 12,555.20`). `BudgetStats` y `EditableBudgetSheet` ya lo usaban. Con esto se cierra `UX-P06`.
- `purple.*` y `blue.*` reemplazados por tokens de marca en `LoginScreen`, el simulador, `ProjectAdminTable` y `toaster`.

## [2026-12-19] - Hex sueltos revisados sin cambios

### Verificado

- Revisados los hex sueltos: son falsos positivos (comentarios, aviso `BRAND_DONTS` y la paleta de render de aluminio y vidrio en `systemVisualSpecs.ts`). No se cambió nada. Queda abierta la opción de mover esa paleta a `renderPalette.ts`.

## [2026-12-19] - Renombrado a camelCase de 31 archivos

### Changed

- 31 archivos kebab-case renombrados a camelCase. `AGENTS.md` actualizado a `companyData`.

### Verificado

- Typecheck, lint y build sin errores.

## [2026-12-19] - Reglas de Firestore verificadas en el emulador

### Verificado

- `node tests/rules/firestore.rules.test.mjs` con el emulador en `:8081`: 93/93 casos OK. Sigue abierto el recorrido completo de presupuestos formales.

## [2026-12-19] - Error de hidratación en /contacto corregido

### Fixed

- `MathCaptchaField`: corregido el error de hidratación #418. Ya no aparece en la consola.

## [2026-12-19] - Imágenes por ancho en el script de Storage

### Changed

- `scripts/optimize-storage-images.mjs` genera variantes por ancho y copia el original si es menor que el nominal.
- `imageLoader` sirve `cover-480w` hasta 480 px, `cover-960w` hasta 960 px y el original por encima.

### Notas

- No se ejecutó contra Storage. Falta la orden del dueño y una copia previa.

## [2026-12-19] - Java y cifra de `_hover` corregidos en la documentación

### Changed

- `PENDIENTES.md`: Java instalado (OpenJDK 21) corregido.
- `apps/web/DESIGN.md`: cifra de `_hover` corregida.

## [2026-12-19] - Medición base de rendimiento en móvil

### Verificado

- 360 px con CPU 4x: LCP de home 2992 ms y TBT ~1000 ms.
- `/servicios` y `/proyectos` redirigen a anclas del home, con CLS de 0.10 y 0.13. Queda abierto.

## [2026-12-19] - Regresar como ícono flotante en móvil

### Changed

- `BackButton`: en móvil (menos de 768 px) pasa a ser un ícono circular flotante abajo a la izquierda, al mismo nivel y tamaño (56 px) que el botón flotante del menú, dentro de un `Portal` para que las animaciones `Reveal` no rompan el `position: fixed`. En escritorio sigue el botón de texto "Regresar".
- `ServiceHeader` y `AuraHeader`: en móvil se oculta la fila del botón, con lo que la foto y el texto suben una fila. En `ProjectDetailView` el botón de escritorio ya no ocupa lugar en móvil.
- `ServiceHeader`: en móvil el título `h1` se oculta visualmente (sigue en el DOM para lectores de pantalla y buscadores), porque el nombre ya aparece sobre la foto; la foto empieza ~33 px más arriba.

## [2026-12-19] - Catálogo de diseño: radios en escala y sin sección editorial

### Changed

- `/design-system`: todos los radios pasan a la escala de `DESIGN.md` (`card` 16 px, `modal` 24 px, `field` 12 px, `pill`). Equivalencias: `lg` y `2xl` a `card`, `xl` y `3xl` a `modal`, `md` a `field`. Se conservan `TokensSection` (demostración de tokens), `NavbarVariants` (comparación de esquinas) y un indicador de 10 px.
- Tema: nuevo token de radio `field` (12 px), que `DESIGN.md` ya declaraba y el tema no tenía.
- `DESIGN.md`: la fuente monoespaciada también vale para identificadores técnicos del admin (slugs y rutas); cifra de `_hover` actualizada (61 en 45 archivos).

### Removed

- Pestaña "Propuesta editorial" de `/design-system` y todo `screens/DesignSystem/editorial/`: usaba la paleta anterior a la marca v2 (`#0B0C0E`, `#F3F2EE`) con hex, hovers y radios a mano.

## [2026-12-19] - Aviso de portada en el admin y PRODUCT.md con marca v2

### Added

- `/admin/servicios` y `/admin/proyectos`: las piezas publicadas sin portada o con foto de reserva muestran el aviso "Sin foto real" (`shared/utils/coverStatus.ts`).

### Changed

- `apps/web/PRODUCT.md`: la paleta de marca pasa a marino, coral y hielo; el negro `#111111` queda retirado.

### Verificado

- Home a 360 px: sin desbordes, sin objetivos táctiles menores de 44 px y sin texto menor de 12 px.
- Los 86 `alt=""` del home son del mapa (miniaturas junto a su texto y teselas de Google Maps); ninguno está en un enlace sin nombre.

## [2026-12-19] - Fotos de servicios y proyectos que no cargan

### Changed

- `ResponsiveImage`: reintenta una vez si la foto falla y, si vuelve a fallar, avisa con `onError` y muestra el `fallback` en lugar de la imagen rota.
- `useImageReveal`: expone `error` y `onError`; la tarjeta se muestra al instante si la foto falla y el plazo máximo bajó de 4 s a 1,5 s.
- `MediaCard` (base de `ServiceCard` y `ProjectCardContent`): si la foto no carga, muestra una superficie marino con ícono neutro; el título y la leyenda ya estaban visibles.
- `ImageWithFallback`: deja de usar `placehold.co`; la reserva es un SVG transparente local.
- `ServiceList`: en la página de servicios, las 3 primeras tarjetas cargan con prioridad. El home mantiene la carga diferida.

## [2026-12-19] - Auditoría del catálogo de diseño y color semántico en prototipo

### Changed

- `SplitProjectRow` (prototipo de `/design-system/ubicacion`): el borde seleccionado y el hover usan el token `brand.primary` en lugar de `primary.500`. Pendiente de revisión visual.

## [2026-12-19] - Limpieza de casts de tema y deriva de DESIGN.md

### Changed

- Quitados los 4 casts `as never` del catálogo de `/design-system` (`ComponentsExtraShowcase`, `GalleryShowcase`, `TokensSection`) tras regenerar los tipos con `typegen`.
- `apps/web/DESIGN.md` (sección "Deriva conocida") con las cifras medidas hoy: 71 `_hover={{` en 50 archivos, 16 archivos con `px` en `DesignSystemUbicacion`, 6 archivos con `purple.*`/`blue.*`.

## [2026-12-16] - Propuestas de navbar y garantía

### Added

- Navbar de escritorio retirado del sitio a pedido del dueño (`SHOW_DESKTOP_NAV` en `AuraNavbar.tsx`); el código se conserva.
- Auditoría UX de la home: hero visible en 1366×768, enlace de WhatsApp en el hero, foco visible en botones, botón «Volver arriba» en escritorio, trato de usted, footer «Servicios», tarjetas sin acción vacía, animación más corta.
- Modo oscuro en negro neutro (`#121212` y `#1E1E1E`) en lugar de azul marino.
- Un solo botón flotante «Escribir por WhatsApp» abajo a la derecha; tema como interruptor arriba a la derecha; sin botón de WhatsApp en el mapa.
- Home: botones «Servicios» y «Proyectos» bajo el texto del hero.
- `/design-system`: diez variantes de barra de escritorio.
- AGENTS.md §3: garantía de 3 meses.

## [2026-12-16] - Navbar de vidrio, regreso suave a Inicio y texto del hero

### Changed

- Navbar de escritorio: cápsula de vidrio flotante, sin separadores; sólida con transparencia reducida o contraste alto.
- «Inicio» en la home vuelve arriba con desplazamiento suave (escritorio y menú móvil).
- Hero: nuevo texto de presentación.
- Las tarjetas en cuadrícula aparecen sin desplazarse, para que las filas no se vean escalonadas.

## [2026-12-16] - Croquis legible en el editor de presupuestos

### Fixed

- `/admin/presupuestos/editor`: el dibujo 2D con cotas pasa de 12 rem a 24 rem de ancho máximo para que las medidas se lean.
- En teléfono, Ancho y Alto del dibujo comparten fila.

### Changed (menú de admin)

- El navbar de admin deja de listar los módulos: queda «Panel» y «Sitio web». `/admin` es una cuadrícula de 10 tarjetas y un solo botón «Nuevo presupuesto»; salen la portada, las métricas, las descripciones y los botones repetidos.
- Detalle del presupuesto: «Fecha de instalación» ya no se corta; las etapas bloqueadas muestran solo el candado (la nota de abajo explica el requisito).

## [2026-12-16] - `apps/functions` migrado a TypeScript (ADR 0012, Fase 2)

### Changed

- `apps/functions` pasa de CommonJS + ESLint 8 a TypeScript 7 con `tsconfig.json`, Oxlint (`oxlint.config.ts`) y Oxfmt. El build usa `esbuild` para empaquetar `index.ts` y `@gya/shared` en `lib/index.js` (`main`); `firebase.json` reconstruye en `predeploy`.
- `@gya/shared` se importa directamente desde functions; se retiran `pnpm run shared:sync`, `scripts/sync-shared-to-functions.mjs`, `apps/functions/src/shared/` y `apps/functions/test/sharedSync.test.js`.
- Los schemas Zod del backend pasan a `packages/shared/src/schemas/reclamo-backend-schema.ts` y `contacto-backend-schema.ts`; `scripts/generate-openapi.cjs` los lee con `tsx` y `contract:generate` no depende del build de functions.
- Pruebas de functions con `node:test` + `tsx` (206 en verde); `openapi.test.js` normaliza CRLF al comparar el contrato.

### Removed

- `apps/functions/.eslintrc.js`, dependencias `eslint`/`eslint-config-google` y `pnpm run shared:sync`.

## [2026-12-16] - Diseño de Figma para la hoja del presupuesto (rama feat/editor-hoja-a4)

### Changed (ajustes del dueño sobre el Figma)

- Hoja y PDF del servidor con el diseño ajustado por el dueño: cliente sin caja, etapas con ícono (Visita técnica · Presupuesto · Fecha de instalación · Producto instalado), plano 2D en la primera columna de la tabla, total en una sola barra y ocho términos con vigencia y garantía escritas en su cláusula. Detalle: `docs/06-presupuestos/diseno-hoja-figma.md`.
- `/admin/presupuestos`: buscador y filtros con conteos arriba de las cifras, estados vacío y de error con acción, foco visible en tarjetas y tokens existentes. El detalle quita las tarjetas que repetían la hoja y muestra el historial dentro de la tarjeta de totales.

### Changed (layout del detalle del presupuesto)

- `/admin/presupuestos/ver`: desde 1024 px, las hojas A4 a la izquierda (794 px, pegadas al borde) y una sola card sticky de 340 px a la derecha (número y estado con "Editar borrador", totales, fechas, historial, etapa y acciones), con 32 px entre columnas; debajo de 1024 px la card va arriba y la hoja debajo. El encabezado de la página queda solo con "Volver a presupuestos".

### Added (etapa del servicio en el registro, ADR 0010)

- Campo `etapa` y `etapaEl` en `presupuestos/{numero}` (`visita_tecnica` → `presupuesto` → `instalacion` → `entregado`), callable `cambiarEtapaPresupuesto` (solo admin; instalación y entrega exigen el presupuesto aprobado) y selector "Etapa del servicio" en el detalle. Pruebas de functions y de web, y demo.

### Changed (reglas de negocio, ADR 0010)

- **Vigencia de 24 horas** como regla fija: `VALIDEZ_DIAS_DEFECTO = 1`, cláusula 1 "validez de 24 horas", detalle y texto de WhatsApp muestran "24 horas". El editor ya no tiene el campo de vigencia.
- **La firma lleva el nombre de la empresa**, sin el nombre ni el cargo del dueño (hoja web y PDF).
- **Se quitó "Etapas de su servicio"** de la hoja y del PDF para ganar espacio.

### Changed (editor ordenado, sin celeste, dibujo en el Anexo)

- El dibujo 2D sale de la tabla de ítems y queda solo en el Anexo \"Croquis por ambiente\" (hoja web, editor con cotas y PDF del servidor).
- El editor pone cada línea en dos filas y queda sin desborde a 375, 768 y 1280 px; targets de 44 px; el campo de vigencia y de garantía ya no parten las cláusulas.
- `sheet.tint` pasa de azul hielo a gris neutro; la cifra "Total cotizado" y el hover de las tarjetas de la lista también quedan sin celeste.

### Added

- Hoja 1 y anexo de croquis del cliente con el diseño de Figma (`entities/budget/ui/sheet/`), en Chakra v3 con tokens `sheet.*`. Detalle y decisiones: `docs/06-presupuestos/diseno-hoja-figma.md`.
- Campos editables Comprobante (Boleta o Factura) y % de anticipo (50 por defecto); franja ANTICIPO · FINIQUITO · TOTAL, términos y condiciones fijos, pago por QR y transferencia.
- `packages/shared/src/lib/hoja-presupuesto.ts`: condiciones, anticipo, términos, cuentas y paginación del anexo, compartidos con el PDF de las functions (`shared:sync`).
- `croquisPrimitivas`, `sinDibujo`, `codigoVano` y `partirDescripcion` en `vano-dibujo.ts`.

### Changed

- **Precio de línea con IGV incluido:** `calcularTotales` suma los importes como total y desglosa el IGV aparte (antes lo sumaba). Pruebas de web y functions actualizadas.
- El anexo de croquis pasa a 3 columnas y 9 tarjetas por hoja, en trazo ink de 1,5 px, y ya no pierde los vanos 7 y 8.
- `apps/functions/src/templates/presupuestoPdf.js` rehecho con el mismo diseño: sin P. UNIT ni fila de IGV, anticipo/finiquito/total, términos, QR y anexo.

### Removed

- Maqueta SVG antigua de la hoja (`layoutBudgetSheet`, láminas de 6 planos) y `entities/budget/config/terms.ts` (pasó a `@gya/shared`).

## [2026-12-15] - Hoja A4 editorial y planos 2D arquitectónicos (rama feat/editor-hoja-a4)

### Added

- `docs/04-adr/0009-planos-2d-y-hoja-a4-editorial.md`: decisión de planos 2D tipo arquitectura CAD, hoja A4 editorial alineada a `DESIGN.md` y formulario de cliente de 4 campos opcionales.
- `docs/12-auditorias/2026-12-15-presupuesto-a4-ux-ui.md`: informe de auditoría UX/UI sobre el presupuesto A4 y PDF, criterios de aceptación (`AC-01`–`AC-11`) y prompt de diseño reutilizable.

### Changed

- `packages/shared/src/lib/vano-dibujo.ts` (y `apps/functions/src/shared/vano-dibujo.js` vía `pnpm run shared:sync`): rediseño de los vanos a planos arquitectónicos 2D CAD (tinta marino `#0B1F4B`, doble línea de marco/hoja, cristal blanco con símbolo técnico, **`F`** centrada en hojas fijas, flechas `←`/`→` en corredizas, líneas discontinuas en proyectante/batiente/ducha y cotas a 45° con `" m"` solo dentro del editor).
- `apps/web/src/entities/budget/lib/sheetLayout.ts` y `BudgetSheet.tsx`: rediseño editorial con marca v2 cumpliendo `DESIGN.md` (_One Coral Rule_ con franja 100 % marino, _Large-Text Coral Rule_ con `brand.coralText`, _Tabular Money Rule_ con `tabular-nums`, tabla y caja Total en marino sólido, tarjeta de cliente con barra inscrita, especificaciones capitalizadas y condiciones vacías omitidas). Lámina de planos 2D paginada a 6 por página (`2 × 3`) con leyenda y cajetín sanitizado (`sinMedidas`).
- `apps/web/src/features/admin/components/budgets/EditableBudgetSheet.tsx`: datos del cliente simplificados a 4 campos opcionales (Nombre o razón social, DNI o RUC, Teléfono, Dirección de obra); inputs y select a `minH="11"` (44 px); descripciones/notas auto-expandibles sin recorte; etiquetas visibles en móvil y resumen de medidas en el botón de plano del editor.

### Fixed

- `sheetLayout.ts`: ahora renderiza las primitivas `text` de `vanoPrimitivas` (habilitando la `F` en la hoja del cliente), elimina la cabecera de tabla fantasma cuando Totales/Condiciones/Firmas saltan de página y corrige el desborde con ≥ 7 vanos en la lámina de planos.
- `BudgetSheet.tsx`: `break-after: auto` en `.budget-sheet-page:last-child` elimina la página en blanco extra al imprimir/guardar PDF desde el navegador.

### Notes

- Verificado en Chrome MCP (modo demo) con 5 presupuestos completos (`PRES-0009` con 8 aperturas en 4 páginas y `PRES-0010` a `PRES-0013` de casos reales del corpus en 2 páginas exactas cada uno). Validado con `shared:sync`, `typecheck`, `lint`, tests de functions (6/6) y `build` (83/83 páginas).

## [2026-12-15] - Editor de presupuestos 100 % en la hoja A4 (rama feat/editor-hoja-a4)

### Changed

- `/admin/presupuestos/editor`: la hoja A4 es el único formulario. Cliente, líneas, medidas, notas y condiciones se escriben sobre ella; automáticos solo la fecha, el número y los totales. Un solo botón «Guardar borrador» al pie.
- Medidas y dibujo: fila plegable por línea con apertura, ancho y alto; el dibujo 2D se genera de ahí. La hoja del cliente ya no muestra la columna «P. unit.»; plazo, garantía y forma de pago salen de lo escrito en la hoja.
- Condiciones guardadas dentro de `notas` (`entities/budget/lib/condiciones.ts`), sin tocar las functions.

### Removed

- Modal «Agregar ventana Nova con medidas», selector de catálogo, cuadro «Escriba el pedido» con su parser, selector de cliente registrado y `BudgetItemsEditor` (y su test).

### Fixed

- El detalle del presupuesto ya no muestra la marca `[CONDICIONES]` dentro de «Notas para el cliente».

### Notes

- Verificado en el navegador con la demo: 3 líneas (una con medidas), guardado como PRES-0007, hoja del cliente sin medidas ni «P. unit.» y hoja de esquemas sin cotas.
- Sin autocompletado ni precio del motor en este prototipo. No se tocaron functions, reglas ni `presupuestoPdf.js`: el PDF archivado del servidor aún imprime «P. unit.».

## [2026-12-15] - DESIGN.md alineado con la marca v2

### Changed

- `apps/web/DESIGN.md`: paleta y reglas pasan de negro `#111111` y "sin azul" a marino `#0B1F4B`, azul hielo `#DCEBF5`, `coral-text` y grises fríos, según `tokens/colors.ts` y el ADR 0005. Botones, navegación, tarjetas y Do/Don't ajustados.

### Notes

- El fondo de página sigue en blanco; el blanco hielo `#F7F9FB` espera aprobación. La sección "Deriva conocida" conserva las cifras del 11/11 y falta medirla de nuevo.

## [2026-12-15] - Reforma AI-First (rama refactor/ai-first-docs-design-system)

### Added

- `.claude/`: permisos, 4 hooks (bloqueo de push/merge/deploy y de reglas de Firebase, aviso de hex, recordatorio de changelog), 5 skills y 6 subagentes.
- Marca v2 en el tema: escalas `marino`, `hielo` y `coral`, tokens semánticos claro y oscuro, botón `coral`, insignias por grupo de estado, recetas `timeline` y `totals`.
- Rutas `/marca` (manual leído de `shared/config/brandPalette.ts`) y pestañas "Marca v2", "Propuesta editorial" y "Prototipos de ubicación" en `/design-system`.
- Modo demo (`NEXT_PUBLIC_DEMO=true`, solo desarrollo) con almacén en memoria para presupuestos formales; historial y cifras (cotizado por mes y por estado) en `/admin/presupuestos`.
- ADR 0001 a 0008, `docs/05-design-system/` (auditoría y guía) y `docs/06-presupuestos/demo.md`.

### Changed

- El editor de presupuestos es la propia hoja A4: se escribe directo sobre ella (cliente opcional, descripciones, cantidades, precios; fecha automática) y los formularios desaparecen. Las medidas y el dibujo de cada línea se editan en un panel bajo la línea, visible solo en el editor.
- Regla de negocio: la hoja que ve el cliente (web, PDF y texto de WhatsApp) no lleva medidas. La hoja 1 es solo texto de lo que se vende o instala y los dibujos van en una hoja de esquemas aparte, sin cotas y con proporción nominal de la apertura. Las medidas se guardan y solo se ven al crear o reabrir el borrador.
- Cliente del presupuesto opcional: `clienteId` ya no es obligatorio y los datos del cliente (todos opcionales) se pueden escribir en la hoja; los escritos pisan a los del directorio.
- El dibujo 2D de cada línea va en una tarjeta redondeada gris con el nombre de la apertura debajo, y la descripción técnica en dos niveles (título en negrita y especificaciones en gris), tanto en la hoja web como en el PDF del servidor, según el generador anterior.
- Editor de presupuestos según el flujo del artefacto "Generador de presupuestos": pedido en texto libre leído en local (sin IA ni red), líneas con dibujo 2D (apertura, medidas, color de perfil y de vidrio), vista previa en vivo de la hoja A4 y, en el detalle, "Imprimir o guardar PDF" y "Copiar texto para WhatsApp". La hoja se maqueta en `entities/budget/lib/sheetLayout.ts` y se pinta en SVG; el dibujo del vano vive en `@gya/shared/lib/vano-dibujo` y lo comparten la web y el PDF del servidor. El `vano` del contrato pasó de `hojas` a `apertura` (+ `perfil` y `vidrio` opcionales).
- La hoja A4 dibuja cada ventana configurada (medidas y hojas fijas/corredizas). El ítem del presupuesto admite un `vano` opcional (`anchoM`, `altoM`, `hojas`) en el contrato; se regeneraron `shared:sync` y `openapi.json`.
- Hoja A4 del presupuesto formal rediseñada (membrete con logo, banda hielo, total en caja hielo, condiciones y firmas) según el diseño del 2026-12-15. Plazo, garantía y forma de pago salen como líneas en blanco; no se imprimen cuentas bancarias hasta confirmar cuáles.
- El configurador de ventana Nova pasó al editor de `/admin/presupuestos` ("Agregar ventana Nova con medidas"); `/presupuesto` redirige al editor y la pestaña "Solicitudes de la web" queda oculta.
- `/presupuesto` queda solo para admin con sesión (`AdminRouteGuard`), con `noindex`, `Disallow` en robots y fuera del sitemap, del footer, del simulador, de las páginas de servicio y del login de clientes. El enlace del panel admin se mantiene.
- `docs/` reorganizado en carpetas numeradas 01-12 y 99 con `git mv`; rutas actualizadas en scripts, tests, AGENTS.md y CLAUDE.md.
- `CHANGELOG.md` de la raíz pasa a `docs/11-changelog/CHANGELOG.md`; `.claude/` deja de ignorarse (solo `settings.local.json`).
- `brand.ink` y compañía son alias de marino; `theme_color` del manifest es marino. Retirado el negro como color de marca.
- `/design-system-2` y `/design-system-ubicacion` se integran como pestañas de `/design-system`.

### Removed

- `docs/presupuestos_generados/` deja de versionarse (lo genera el E2E).

### Notes

- Sin push, merge ni deploy. Vitest y Playwright no se corrieron.

## [2026-12-15] - Cierre de pendientes menores

### Added

- Tarjeta "Presupuestos formales" en `AdminHubScreen` que lleva a `/admin/presupuestos`.

### Notes

- La regla `blogPosts` ya existía en `firestore.rules`; se quita de pendientes.
- Auditorías de 2026-11-30 en `docs/12-auditorias/2026-11-30/`.
- Siguen abiertos, por decisión del dueño o por falta de autorización: prueba en emulador, deploys, precios del cotizador y lotes MD3.

## [2026-11-20] - Revisión de pendientes

### Changed

- `docs/10-planes/PENDIENTES.md` actualizado contra el código: CRM ya en `main`, `theme/index.ts` partido (66 líneas), modales del admin unificados, navbar de escritorio a 48 px.
- `entities/supplier/lib/groupBySupplier.ts` reutiliza `round2` de `entities/quote` (se elimina la copia).

### Added

- `docs/10-planes/PREGUNTAS-PENDIENTES.md`: preguntas al dueño que desbloquean lo que queda.

## [2026-11-16] - CRM y presupuestos formales (PRES-0001)

Rama `feat/crm-presupuestos`. Plan en `docs/06-presupuestos/plan-crm-presupuestos.md`. Sin commit ni deploy. Sin probar en el emulador (ver `docs/10-planes/PENDIENTES.md`).

### Added

- Presupuesto formal en `/admin/presupuestos`: listado con búsqueda y filtro por estado, editor (`/admin/presupuestos/editor`) y detalle (`/admin/presupuestos/ver?numero=`). Entidad nueva `entities/budget`.
- Cuatro Cloud Functions callables, todas con custom claim `role=admin`: `guardarPresupuesto` (totales, IGV 18 % y correlativo `PRES-0001` en una transacción), `cambiarEstadoPresupuesto` (borrador → enviado → aprobado | rechazado), `generarPresupuestoPdf` (hoja A4 con `pdfkit`, archivada en Storage) y `setAdminRole`.
- Contrato compartido en `@gya/shared`: `presupuesto-schema.ts`, `cliente-crm-schema.ts` y `lib/presupuesto-totales.ts` (cálculo en céntimos, usado por la function y por la vista previa de la web).
- `scripts/sync-shared-to-functions.mjs` (`pnpm run shared:sync`): copia esos módulos a `apps/functions/src/shared/` transpilados a CommonJS. Un test de functions falla si la copia queda desactualizada.
- `scripts/set-admin-claim.mjs`: asigna el primer claim de admin (emulador por defecto; `--apply --prod` explícito).
- Productos y servicios: unidad `ml` y activar/desactivar desde `/admin/inventario`.
- Clientes: editar, activar/desactivar, persona de contacto y notas en `/admin/clientes`; acceso directo "Armar presupuesto".
- Pruebas: 24 casos nuevos de functions (`presupuesto`, `adminRole`, `presupuestoPdf`, `sharedSync`), 11 de web (`presupuesto-totales.test.ts`) y casos nuevos en `tests/rules/firestore.rules.test.mjs`.

### Changed

- **Admin solo por custom claim.** `isAdmin()` en `firestore.rules` ya no acepta `users/{uid}.role`; `AuthContext` toma el rol de `getIdTokenResult()`.
- `firestore.rules`: `presupuestos` es de solo lectura para admin (escriben las functions); validación mínima de `unit`, `unitPrice` e `isActive` en `productos`.
- `storage.rules`: `presupuestos/{numero}/*` legible solo por admin, sin escritura desde el cliente.
- El alta de clientes del panel ya no inventa el correo `cliente_{dni}@gyacompany.com`.
- `/admin/presupuestos` pasa a tener dos vistas; las solicitudes del cotizador web quedan en la pestaña "Solicitudes de la web".

### Notes

- Orden de despliegue obligatorio: functions → claims (`set-admin-claim.mjs`) → hosting → reglas. Con las reglas antes que los claims, los admin pierden el acceso.
- `apps/functions/test/openapi.test.js` falla en este equipo por saltos de línea CRLF de `docs/08-seguridad-y-backend/api/openapi.json`; no lo causa este trabajo.

## [2026-11-13] - Catálogo de 13 servicios, fichas técnicas y blog en Firestore

Rama `feat/catalogo-13-servicios` (Fases 0–4). Sin deploy.

### Added

- Reglas de contenido editorial y 4 perfiles de agente para redacción técnica, verificación de marca y QA.
- 13 placeholders de servicio y matriz técnica de 145 hechos verificados.
- 13 fichas técnicas JSON auditadas en `docs/09-seo-y-contenido/contenido/servicios/*.json` y revisión consolidada en `docs/09-seo-y-contenido/contenido/servicios/REVISION.md`.
- `scripts/apply-service-catalog.mjs`: aplica el catálogo de 13 servicios en Firestore (emulador por defecto; `--apply --prod` explícito).
- Editores `SpecsEditor`, `SystemSheetsEditor` y `FaqsEditor` en `/admin/servicios`, más `ServiceSpecsSection` en las páginas públicas de servicio.
- Blog en Firestore: panel `/admin/blog` con sanitización, ruta `/blog/ver` para posts publicados tras el build, 6 artículos nuevos + 1 reescrito y `scripts/migrate-blog-to-firestore.mjs`.

### Changed

- Ampliación de `ServiceSchema` y `approvedNewServices.ts` para las 13 fichas técnicas (`specs`, `features`, `benefits`, `systemSheets`, `faqs`).
- `ServiceFormModal`: fix para conservar `gallery[].system` al guardar servicios.
- Home (`/#servicios`) y Navbar actualizados con las 13 tarjetas de servicio.
- Limpieza de `"antirruido"` en sistemas de aluminio (aclarado como exclusivo de PVC).

### Notes

- Pendiente de ejecución/autorización: responder `[POR CONFIRMAR]` en `docs/09-seo-y-contenido/contenido/servicios/REVISION.md`, agregar `blogPosts` en `firestore.rules`, correr `--apply --prod` de ambos scripts con rebuild para `sitemap.xml`, subir fotos reales de los 3 servicios nuevos y verificar en navegador / 360 px.

## [2026-11-13] - Panel admin: catálogo de proveedores, sistemas en borrador y pedido de compra

Rama `feat/dashboard-proveedores`, un commit de control por fase (`d2487419`, `59a40cff`, `cdcf2a69`, `ddc8303d` y el de cierre). Sin deploy.

### Added

- `scripts/sync-proveedores.mjs`: copia el catálogo de la API de proveedores (`localhost:8000`) a Firestore (`proveedores_productos`). Emulador por defecto; `--prod`, `--dry-run`, `--imagenes` y `--docs`. Si la API está apagada, no cambia nada.
- `entities/supplier`: productos de proveedor, pedido de compra (`purchaseOrderService`, correlativo `PC-AAAA-0001`), agrupado por proveedor y hoja A4 (`PurchaseOrderSheet`).
- `entities/system`: sistemas por servicio con alias por proveedor y estado borrador o publicado. 52 sistemas propuestos (25 de aluminio, 12 de templado y acero, 15 de techos, espejos y vidrios).
- `/admin/pedidos` (`PurchaseOrderScreen`) y `/admin/sistemas` (`SystemsScreen`).
- `docs/07-datos/dashboard-proveedores/`: spec, plan, tareas, entrevista al dueño, flujos, pantallas y tres estudios de catálogos.

### Changed

- `firestore.rules` y `storage.rules`: `proveedores_productos`, `pedidos_proveedor`, `contadores/pedidos-*` y `proveedores/**` solo admin; `sistemas` legible por el público solo si está publicado.
- `AdminNav` y `AdminHubScreen`: enlaces a Sistemas, Pedidos y Presupuestos.
- `AGENTS.md` §3: el catálogo de sistemas pasa a Firestore; los 6 sistemas del cotizador no cambian.
- La copia de datos de proveedores sale de `apps/web/src/shared/data/proveedores/` y queda en `docs/07-datos/gemini-data/proveedores/`.

### Verified

- `pnpm run typecheck`, `pnpm run lint` y `pnpm run build` en verde. Ninguna página pública carga los chunks con datos de proveedores.

### Notes

- Sin ejecutar: el script contra el emulador, las pruebas de reglas (27 casos nuevos), la prueba en navegador, la revisión de textos con `copy-vidrieria` y la revisión a 360 px.
- Ningún producto trae precio y Favitem no tiene productos en la API.

## [2026-11-12] - Cotizador de presupuestos: culminación total (Fases 0-7), render 2D SVG, medios de pago y catálogo de proveedores

### Added

- `entities/quote/ui/Window2DPreview.tsx`: componente de renderizado 2D vectorial en SVG dinámico según número de hojas (1 paño fijo, 2, 3 o 4 hojas corredizas con jalador y guías), división de cuerpos superior/inferior para alturas >1.80m y colores reales de perfilería y vidrio.
- `apps/web/src/assets/branding/B1-Yape.svg` y `B2-plin.svg`: logotipos vectoriales oficiales de Yape y Plin integrados con `bbva.svg` en las hojas de presupuesto formal (`NovaQuoteSheet.tsx` y `QuoteSheet.tsx`).
- `apps/web/src/shared/data/proveedores/catalogo-proveedores-servicios.ts` y `productos-proveedores.json`: catálogo estructurado con 435 productos de proveedores (Corporación Corrales, Eduhg, Favitem y HPD Glass) y matriz técnica vinculada a los 13 servicios de instalación de la empresa.
- `docs/06-presupuestos/INFORME-TECNICO-COTIZADOR.md`: informe técnico consolidado para Claude Code con análisis de proveedores, arquitectura de 2 fases (REST <5ms vs RAG para ahorro de tokens de API Key gratuita) y 5 propuestas de mejora.
- `docs/07-datos/proveedores/`: 5 documentos de base de conocimiento (1.8 MB) consolidados localmente para independencia del servidor de proveedores.
- `apps/web/tests/e2e/generate-carolina-pdf.spec.ts` y `generate-4sashes-pdf.spec.ts`: pruebas de simulación E2E de usuario que emiten presupuestos membretados y generan PDFs A4 de alta fidelidad.

### Changed

- `screens/Presupuesto/PresupuestoWizardScreen.tsx`: flujo modernizado con captura inmediata de Nombre y Celular en el primer paso, render 2D en tiempo real, checkbox accesible para La Molina y botón "PREVISUALIZAR PRESUPUESTO".
- `shared/config/nav-items.ts`: remoción de "Presupuesto" de todas las barras de navegación (`NAV_ITEMS` y `MOBILE_NAV_ITEMS`); reubicado exclusivamente en el Footer bajo "Servicios y Sitelinks".
- `entities/window/model/index.ts` y `entities/quote/config/pricing.ts`: incorporación de las series de proveedores `ventana_serie20`, `ventana_serie35` y `mampara_serie62`.
- `apps/web/src/features/presupuesto/components/QuoteCart.tsx`: actualización a Checkbox accesible y botón "PREVISUALIZAR PRESUPUESTO".

### Verified

- `pnpm run typecheck`: 0 errores.
- `pnpm run lint`: 0 errores.
- `pnpm run build`: 71/71 páginas estáticas compiladas exitosamente.
- Tests E2E de Playwright: 100% aprobados.

## [2026-11-11] - Cotizador: motor de reglas de ventana Nova

### Added

- `entities/quote/config/pricing.ts`: constante `WINDOW_PRICING` con el precio crudo por m2 (240), el recargo del templado (+30 %), el precio de arenado y laminado (80), el flete, el IGV y el precio de lista.
- `entities/quote/lib/windowRules.ts`: módulo puro con `validateWindow` (validación de medidas), `computeSashes` (cálculo de hojas), `splitBodies` (división en cuerpos), `priceWindow` (precio de la ventana) y `quoteTotals` (subtotal, flete, IGV, total y precio de lista).
- `apps/web/tests/unit/window-rules.test.ts`: pruebas unitarias con los valores de referencia del dueño.

### Changed

- `entities/quote/index.ts`: el barrel exporta el motor nuevo.

### Notes

- La pantalla `/presupuesto` todavía no usa el motor. El calculador anterior no se tocó.
- Especificación en `docs/06-presupuestos/cotizador-presupuesto/`.

## [2026-11-11] - Movimiento cine, componentes modulares y tokens MD3

### Added

- `shared/providers/theme/index.ts`: tokens de forma MD3 (`xs` a `full`) y capas de estado (`state.hover`, `state.focus`, `state.pressed`, `state.drag`).
- `features/location/immersive/StorePanel.tsx`, `ProjectDetail.tsx` y `floatingPanelStyles.ts`: partes que salen de `FloatingPanel.tsx`.
- `widgets/Navbar/mobile/MenuHeader.tsx`, `MenuNavList.tsx` y `MenuFooter.tsx`: secciones del menú móvil.
- `features/home/components/clients/ClientTestimonialCard.tsx`: tarjeta de testimonio.

### Changed

- `shared/components/motion/Reveal.tsx`: nueva prop `motion` (`default` o `cine`). El modo `cine` dura 1 s, usa la curva `cubic-bezier(0.16, 1, 0.3, 1)`, se desplaza 24 px y escalona 70 ms por elemento. Con movimiento reducido no anima.
- `widgets/Navbar/mobile/MenuOverlay.tsx`: se divide en `MenuHeader`, `MenuNavList` y `MenuFooter`. La zona de enlaces hace scroll y el pie queda fijo.
- `features/location/immersive/FloatingPanel.tsx`: se divide en `StorePanel`, `ProjectDetail` y `floatingPanelStyles.ts`.
- `features/home/components/clients/ClientCard.tsx` y `ClientsSection.tsx`: el testimonio sale de la tarjeta de cliente.
- Otros cambios menores en `app/contacto/ContactPageClient.tsx`, `screens/Projects/ui/ProjectDetailView.tsx`, `screens/Tienda/ShopScreen.tsx` y `screens/DesignSystem/sections/`.

### Notes

- 25 archivos: 1227 líneas añadidas y 1001 eliminadas. El detalle por archivo está en `git show 78e1ed87`.

## [2026-11-11] - Barra de 4 enlaces, horario centralizado y CRM

### Added

- `entities/service/api/approvedNewServices.ts`: tres servicios aprobados (`espejos`, `frenos-hidraulicos` y `mantenimiento`) y `seedApprovedNewServices`, que crea solo los que aún no existen en Firestore. `seedServices.ts` lo reexporta.
- `features/admin/components/ConfirmDeleteDialog.tsx`: diálogo de confirmación para borrar servicios.
- Botón «Cargar Servicios Nuevos» en `app/admin/servicios/page.tsx` (`ServiceAdminTable.tsx`).

### Changed

- `shared/config/nav-items.ts`: «Contacto» sale de `NAV_ITEMS`. Nuevos `CONTACT_NAV_ITEM` y `FOOTER_EXPLORE_ITEMS` (pie: enlaces principales, Contacto y Mi cuenta).
- `widgets/Navbar/AuraDesktopNav.tsx`: usa `NAV_ITEMS` sin «Mi cuenta».
- `app/admin/layout.tsx`: envuelve las rutas de admin en `AdminRouteGuard`.
- `packages/shared/src/company-data.ts`: nuevo bloque `schedule` (días, horas, apertura 8 y cierre 18) y campo `horario`.
- `entities/store/lib/useIsStoreOpen.ts`, `features/location/useLocationData.ts` y `widgets/Footer/Footer.tsx`: el horario sale de `companyData`, no de valores escritos a mano.
- `app/admin/servicios/page.tsx` y `ServiceAdminTable.tsx`: el borrado usa `ConfirmDeleteDialog` en lugar de `window.confirm`.
- `app/admin/proyectos/page.tsx`: ajustes en la pantalla de proyectos del CRM.
- `tests/rules/firestore.rules.test.mjs`: 31 líneas nuevas de pruebas de reglas.

- `app/contacto/ContactPageClient.tsx`: el chip «Seguimiento» pasa de la variante `info` a `chipInk` para mejorar el contraste del texto.

## [2026-11-11] - Lint: `useImageReveal` en su propio archivo

### Changed

- `shared/components/Image/useImageReveal.ts`: hook del revelado de imagen (`IMAGE_REVEAL_TIMEOUT_MS`, 7 s), separado de `ImageReveal.tsx` para resolver los avisos de react-refresh.
- Once componentes que usaban el hook se ajustan a la nueva importación (blog, galerías, tarjetas de medios y prototipos de proyectos).

## [2026-11-11] - Seguridad: admin solo por rol en `firestore.rules`

### Changed

- `firestore.rules`: `isAdmin()` deja de aceptar correos `@gyacompany.com` verificados. Quedan el claim `role=admin` y `users/{uid}.role == 'admin'`. Decisión del dueño.
- `docs/10-planes/PENDIENTES.md`: se cierran D1 a D4.

### Notes

- Este commit no incluye el despliegue de las reglas a Firebase.

## [2026-11-11] - Navegación y scroll móvil (lote 1)

### Changed

- `widgets/Navbar/mobile/MenuOverlay.tsx`: si el menú se cierra navegando a otra página, la entrada de historial que se añadió al abrirlo ya no obliga a pulsar "Atrás" dos veces; al volver a ella se salta sola.
- `styles/global.css`: `scroll-behavior: smooth` solo con `prefers-reduced-motion: no-preference`.
- `app/layout.tsx`: `viewportFit: "cover"` y márgenes con `env(safe-area-inset-*)` en el contenedor, para que las áreas seguras tengan valor en teléfonos con notch o barra de gestos.

### Notes

- El síntoma "vuelvo a Home y veo el footer" no se reprodujo en Playwright a 360 px; este lote no lo da por resuelto.

## [2026-11-11] - Transiciones suaves entre páginas (lote 2)

### Added

- `shared/components/motion/PageTransition.tsx`: envuelve el contenido de cada `page.tsx` público en `<ViewTransition>`. Los enlaces con `transitionTypes` deslizan; el resto de navegaciones hace un fundido.
- `shared/components/motion/MotionCssVars.tsx` y `VIEW_TRANSITION` / `MOTION_CSS_VARS` en `shared/constants/motion.ts`: las duraciones y la curva de la transición se definen una sola vez y llegan al CSS como variables `--vt-*`.
- `shared/hooks/ui/useRevealState.ts`: estado de revelado compartido por `Reveal` e `ItemGridLayout`. `EASE_REVEAL` reemplaza tres copias de la misma curva.

### Changed

- `styles/global.css`: las view transitions pasan a `vtFade`/`vtSlide` solo con `opacity` y `translate` (se quitó el `blur` de 3 px, que iba contra el presupuesto de movimiento) y a variables en vez de números a mano. Los clics atraviesan la capa de transición.
- `Reveal` ya no parte oculto en el HTML inicial: el contenido es visible hasta que el observador está listo. `ItemGridLayout` en gama baja deja de animar (antes sí), igual que `Reveal`.

### Notes

- Las view transitions no necesitan opción en `next.config` con Next 16.4 y React 19.3: faltaba el componente `<ViewTransition>`. Corrige el diagnóstico del informe de auditoría.
- Límites conocidos: el botón "atrás" del navegador no anima y los deslizamientos solo existen en el navbar de escritorio.

## [2026-11-11] - Auditoría UI/UX y Material Design 3

### Added

- `docs/05-design-system/INFORME-UI-UX-MD3.md`: verificación del trabajo de OpenCode (build, tsc y eslint en verde), pruebas de UI en navegador y brechas frente a MD3.
- `docs/12-auditorias/PROMPTS-AGENTES.md` y agentes `qa-gates`, `auditor-naming-dry`, `auditor-md3`, `ui-navegador-movil` en `.claude/agents/`.

- MCP `motion` (documentación de Motion, gratuito) registrado con alcance local. Se auditó antes el paquete `motion-ai` (MIT, sin scripts de instalación, instalador interactivo que también registra el servidor de pago `motion-plus`); se descartó el instalador y se registró solo el servidor gratuito a mano.

### Notes

- Sin cambios de código en la web ni de dependencias. Los lotes de corrección quedan en `docs/10-planes/PENDIENTES.md`.

## [2026-11-11] - Capa `entities` y fronteras FSD activas

### Added

- **Entidades nuevas** en `apps/web/src/entities/`: `project`, `service`, `window`, `quote`, `client`, `store`, `product` y `order`, con segmentos `api/`, `model/`, `lib/`, `data/` y `ui/` según corresponda.
- **Widgets nuevos:** `widgets/StoreSection` y `widgets/AdminLayout`.

### Changed

- **ESLint FSD:** `features → features` pasa a error. La regla enumera las carpetas para permitir imports dentro de la propia feature y bloquear solo las ajenas.
- **Contratos compartidos:** `Product`, `Order`, `OrderItem`, `ClientProfile` y `UserRole` se reexportan desde `entities/*/model`; los schemas Zod de `packages/shared` no se movieron.
- **`features/presupuesto`:** conserva el wizard, el schema de formulario y el envío; la tabla de precios, los cálculos y la hoja pasaron a `entities/quote`.
- **`features/products`:** se retira; `OrderDraftContext` pasa a `features/admin/context/`.
- **`getServiceHref`** baja a `entities/service/lib`; `useMapProjects` baja a `entities/project/api` y cierra el ciclo `home ↔ location`.

### Fixed

- Build del export estático: `HomeView` importa `ProjectsList` por segmento para no arrastrar hooks ni modales de cliente desde el barrel de la entidad.

## [2026-11-10] - Purga de código sin uso en `apps/web`

### Removed

- **Archivos:** `features/admin/components/index.ts` y `shared/api/firebase/index.ts` (barrels que nadie importaba).
- **Funciones y helpers sin llamadas:** `normalizeRole`, `validateClientRegistration` (`auth-service.ts`); `useProjectsByService` (`useProjects.ts`); `getProjectsByServiceId` (`projectsRepository.ts`); `getServiceById` (`servicesRepository.ts`); `uploadServiceFile`, `uploadProjectFile`, `deleteFile`, `deleteEntityFolder`, `extractStoragePath` (`storageService.ts`); `binarySearchBy` (`algorithm-utils.ts`); `useColorModeValue` (`color-mode-hooks.ts`).
- **Constantes y tipos sin uso:** `QUOTE_NUMBER_REGEX`, `LabItem`, `Env`, `IconSizeToken`, `ICON_SIZES`, `MarkerType`; el proxy deprecado `auth` en `shared/lib/firebase.ts`.
- **Imports sin uso:** `React` y `Box` en 12 archivos (`tsc --noUnusedLocals`).
- **Tests:** se quitan los casos de las funciones eliminadas en `auth-service`, `quote-number` y `algorithm-utils`.

### Kept on purpose

- `components/ui/*`: piezas de la librería Chakra (p. ej. `AlertTitle`, `DialogBackdrop`) se conservan como superficie completa de cada wrapper.
- `imageLoader.ts`: lo carga `next.config.mjs` por ruta de archivo.
- `export default` de componentes con `React.memo`: sí se importan (algunos vía barrels).

## [2026-11-09] - Componentes de `/design-system` con el manual v1.0 y ajuste del inicio

### Added

- **Variantes nuevas en el tema** (`theme/index.ts`), junto a las existentes: botón `pill` (píldora seleccionable), badge `chip*` (pastilla única de 28 px), campo `field` (anillo también en estado inválido) y tarjeta `flat`. Solo se usan en `/design-system`.
- **Patrón B** (`screens/DesignSystem/components/PatternB.tsx`): escenario con foto, tarjeta de vidrio flotante y barra de píldoras, tomado del prototipo de ubicación inmersiva.
- Secciones nuevas en `/design-system`: marca (logo, color, tipografía, voz), hero y landings, barra de 4 enlaces y footer con sitelinks, botones y formulario con estados.

### Changed

- **Inicio:** se quitan los botones «Pedir presupuesto» y «Ver obras» del hero; el orden pasa a hero, beneficios (8 tarjetas), servicios, proyectos, clientes y ubicación. La flecha del hero lleva a Servicios.
- `/design-system`: abre en «Tokens y reglas»; corregidos textos desfasados («azul marino», «degradado», «cristal líquido», «rojo serif») y radios fuera de la escala (`2xl` a `card`, `3xl` a `modal`).
- `DESIGN.md`: navegación con 4 enlaces, variantes nuevas, patrón B y deriva actualizada; se declara la fuente monoespaciada.

### Removed

- Pestaña «Propuesta UI»; `ResponsiveScaleShowcase`, `ViewportAndStatesV2Showcase`, `CardVariantsShowcase` y `FormControlsShowcase` (duplicados); `GalleryShowcase` e `ImageRevealShowcase` ya no se repiten dentro de otras pestañas.

## [2026-11-09] - Limpieza documental y unificación del paquete de marca

### Changed

- **`docs/03-arquitectura/HANDOFF-IA.md`** se reduce al estado vigente y a las trampas conocidas; el historial queda solo en este changelog.
- **`docs/03-arquitectura/ARQUITECTURA.md`** corrige variantes de botón y retira el conteo de rutas y el estado de 2026-11-02.
- **`docs/09-seo-y-contenido/SEO-JERARQUIA.md`** se reescribe con las rutas y títulos vigentes; se elimina la ruta `/servicios` y el copy obsoleto.
- **`docs/09-seo-y-contenido/SEO-TECNICO-Y-METRICAS.md`** pasa de plan por fases a documento de arquitectura SEO implementada, con invariantes, correcciones y auditoría.
- **`docs/09-seo-y-contenido/MANUAL-SEO-LOCAL.md`** retira el teléfono secundario y suaviza la promesa de posiciones.
- **`docs/99-archivo/marca-v1/ENTREGABLES-MARCA.md`** deja de repetir el checklist del design system y la lista de pendientes; enlaza a `DESIGN.md` y `PENDIENTES.md`.
- **`docs/99-archivo/marca-v1/PROPUESTA-MEJORAS.md`** delega estrategia y estado de entregables al manual y a `ENTREGABLES-MARCA.md`.
- **`docs/02-marca/MANUAL-DE-MARCA.md`** y su versión `.html` retiran la contradicción ya resuelta con `PRODUCT.md`, agregan el UI kit y alinean los pendientes.
- **`docs/07-datos/data/company.json`** corrige horario (L–S 08:00–18:00), garantía (3 meses) y número de servicios (13).
- **`docs/08-seguridad-y-backend/api/README.md`** cambia la variante de botón `aura` por `primary`.

### Removed

- **`docs/99-archivo/marca-v1/PREGUNTAS-MARCA.md`**: las respuestas ya están integradas en el manual v1.0. Recuperable con `git show d00687c:docs/99-archivo/marca-v1/PREGUNTAS-MARCA.md`.
- **`docs/08-seguridad-y-backend/api/D1-ficha ruc V1.pdf`**: documento de SUNAT (2022) desactualizado.
- **`docs/diplomado/`**: resto suelto del material del diplomado; la copia vigente está en `docs/99-archivo/material-diplomado/diplomado/`.

### Notes

- `pnpm run typecheck` pasa. No hay cambios en páginas públicas ni despliegue.

## [2026-11-09] - Manual de marca v1.0 y sistema de diseño alineado

### Added

- **`docs/02-marca/MANUAL-DE-MARCA.md` v1.0**: cierra el borrador con las respuestas del dueño (2021, equipo de 4, usted, nombre completo, cobertura de 5 distritos, plazos y presencia de marca) y agrega misión, visión y valores propuestos.
- **`docs/99-archivo/marca-v1/MANUAL-DE-MARCA-v1.html`**: versión legible e imprimible del manual, con Lora + Inter, negro, blanco y coral.
- **`docs/99-archivo/marca-v1/PROPUESTA-MEJORAS.md`**: solución propuesta por la consultoría con diagnóstico, plan por horizontes (0–30, 31–90, 91–180 días), estrategia SEO priorizada, entregables y KPI.
- **`docs/99-archivo/marca-v1/PROMPT-CONSULTOR-MARCA.md`**: prompt maestro reutilizable (consultor senior del sector construcción) para producir manual de marca, estrategia SEO, planificación y lista de entregables sin inventar datos.
- **`docs/99-archivo/marca-v1/BRAND-KIT.html`**: brand kit revisable con logo e isotipo, variaciones, paleta con contraste, tipografía, estilos, plantilla de presupuesto A4, aplicaciones y lista de archivos. Incluye botón de impresión.
- **`docs/99-archivo/marca-v1/PROMPT-BRANDING.md`**: prompt de branding con criterio de estudio de diseño, listo para copiar.
- **`docs/99-archivo/marca-v1/UI-KIT.html`**: UI kit web revisable con navegación y footer, landing de inicio, plantillas de servicio, proyecto y distrito, tarjetas, formularios, estados, reglas responsive, accesibilidad e inventario de 30 componentes con su estado real.
- **`docs/99-archivo/marca-v1/ENTREGABLES-MARCA.md`**: mapa de las 8 fases del proceso de marca, estado real (entregado, parcial, pendiente), regla de fuente única en `docs/` y checklist de unificación del design system.
- **`/design-system`**: tarjeta "Acento coral" con el uso permitido (una palabra en un título grande) y el límite de contraste; badge "Manual de marca v1.0".

### Changed

- **Un solo rojo**: `brand.coral #FF5A5F` como único acento (logo, una palabra de un título y "PRESUPUESTO" impreso), con uso limitado a texto grande por contraste. Se retiran `#D62828`, `#FF5A5A`, `brand.quoteRed`, `brand.logoCoral` y `brand.red`.
- `apps/web/DESIGN.md`, `apps/web/.impeccable/design.json`, `apps/web/PRODUCT.md` y `TokensSection.tsx` aplican la regla "The One Coral Rule" y el límite de texto grande.
- `AGENTS.md`, `claude.md`, `docs/README.md`, `docs/10-planes/PENDIENTES.md`, `docs/03-arquitectura/HANDOFF-IA.md` y `apps/web/DESIGN.md` dejan de referirse al manual v0.1 y al cuestionario pendiente.
- **Refactor de la documentación de marca**: se retiran del manual (§9 y §10.2) y de la versión `.html` los pendientes ya resueltos (sistema de diseño, `PRODUCT.md` y `PENDIENTES.md`); la audiencia en `claude.md` vuelve a reflejar la decisión del dueño (la web capta hogares y respalda a constructoras).

### Notes

- `pnpm run typecheck` y `pnpm run build` pasan. No hay despliegue. Las páginas públicas siguen congeladas hasta que el dueño apruebe cada lote.

## [2026-11-09] - Migración al sistema de diseño único (plan 25)

### Added

- **`apps/web/DESIGN.md`** y **`apps/web/PRODUCT.md`**: sistema de diseño único ("El Plano de Obra") y contexto de producto. Datos auxiliares en `apps/web/.impeccable/design.json`.
- **`docs/CUESTIONARIO-DISENO.md`** con las decisiones del dueño y **`docs/25_PLAN_MIGRACION_DISENO.md`** (8 fases con checklist).
- Hero con dos acciones (Pedir presupuesto por WhatsApp, Ver obras). La sección "Para constructoras e inmobiliarias" se creó y se retiró el mismo día por decisión del dueño: la página muestra portafolio y servicios.
- **`components/ui/badge.tsx`** y variantes de `Alert` por estado (success, warning, danger, info).

### Changed

- Fondo blanco; negro de marca como `brand.ink`; un solo rojo de título (`quoteRed`); botones en oración (primary, outline, ghost, whatsapp); campos de 48 px.
- Garantía de 3 meses y horario lunes a sábado 8:00 a 18:00 en beneficios, presupuesto, mapa y etiqueta "abierto".
- `/design-system` con tokens reales y 11 pestañas; "Mi cuenta" apunta a `/mi-cuenta`.
- `claude.md` es ahora el punto de entrada con orden de lectura y regla de precedencia (proveedor sobre datos locales).

### Deployed

- Hosting desplegado (https://gya-app-4c8a9.web.app), merge a `main` (`1f6b2902`) y push a `origin/main`. `functions` sin cambios.

### Removed

- `docs/DESIGN-SYSTEM.md`, `docs/BRAND-KIT.md`, `docs/PROMPT-REDISENO-DS.md` y `docs/23_PLAN_DESIGN_SYSTEM_V2.md` (recuperables con `git show <commit>:docs/<archivo>`).
- Tokens `navy`, papel cálido y `redQuote`; variantes de botón `aura`, `navy`, `studio*` y `brand`; `NavItemLarge`, `UtilityLink`, `PaperToneShowcase` y `ServiceCardV2Showcase`.

## [2026-11-09] - Rediseño estructural de la navbar móvil

### Added

- **`docs/24_PLAN_NAVBAR_MOVIL.md`**: plan y decisiones del rediseño (barra siempre visible, hoja en tres zonas, `MOBILE_NAV_ITEMS`).
- **Menú móvil en tres zonas**: cabecera propia con cierre dentro del focus trap, zona central scrolleable con acordeón de servicios y pie sticky con CTA de WhatsApp, teléfono, cuenta y tema.

### Changed

- **`AuraNavbar`**: la barra móvil usa `MobileNavbarV2` y deja de ocultarse según la dirección del scroll.
- **`MenuOverlay`, `MenuLink`, `MenuToggle`, `MobileNavbarV2` y `ServicesAccordion`**: rediseño estructural, gutters de 24 px, `env(safe-area-inset-*)` y targets de 44 px.
- **`docs/README.md`**: indexado el plan 24.

### Removed

- **`MobileNav.tsx`** (navbar móvil anterior) y **`mobile/hooks/useScrollDirection.ts`**.

### Fixed

- **Hydration mismatch en desarrollo** (`css-k2gp1s` vs `css-1n6kw6f`): causado por ejecutar `next build` con `next dev` activo sobre el mismo `apps/web/.next`. Documentado en `docs/03-arquitectura/GUIA-DESARROLLO.md`.

## [2026-11-09] - Purga y orden del monorepo

### Added

- **`scripts/README.md`**: catálogo de scripts vivos, de mantenimiento e históricos.
- **`docs/99-archivo/material-diplomado/diplomado/`**: el material del diplomado sale de `docs/` para no mezclarse con planes de producto.

### Changed

- **Tests de reglas**: `rules-smoke.sh` se consolidó en `tests/rules/` junto a `firestore.rules.test.mjs`.
- **Tests unitarios**: `auth-service.test.ts` se movió a `apps/web/tests/unit/`.
- **Documentación**: README con 6 sistemas, `PENDIENTES` sin deudas resueltas, índice de `docs/` con los planes 22/23, `SKILLS` con la ruta real del lock y `02_AI_HANDOFF` sin referencias a documentos borrados.
- **Configuración**: se retiró el bloque obsoleto `minimumReleaseAgeExclude` de Next 16.3.2 en `pnpm-workspace.yaml` y la regla ESLint de `functions/**` en `apps/web`.

### Removed

- Artefactos huérfanos de la raíz: `.next/` (219,5 MB) y los dos `.tsbuildinfo` (1,9 MB).
- Código sin uso: `components/ui/app-icon.tsx`, `features/auth/hooks/useUserProfile.ts` y `shared/constants/errorMessages.ts`.
- `GYA_Inventario_2026-08-24.xlsx` se movió fuera del repo (backup local).

## [2026-11-08] - Design system único (`docs/DESIGN-SYSTEM.md`)

### Added

- **`docs/DESIGN-SYSTEM.md`**: única fuente de verdad de marca, tokens, componentes y UX. Fusiona el manual de marca v2, las reglas del kit, las reglas de marca de `claude.md` y las convenciones de UI de `AGENTS.md`. Incluye la auditoría (P0/P1/P2), el equipo, el plan por fases con dos puertas de aprobación y el prompt en 6 bloques. Base visual: marca v2 (Source Serif 4 + Inter, navy `#002060`).

### Changed

- `claude.md` (raíz) reducido a un puntero; `AGENTS.md` §4 sustituye las convenciones de UI por un puntero y un resumen mínimo; los prompts de `docs/gya/prompts/` apuntan al documento único.
- Índices (`README.md`, `docs/README.md`, `docs/07-datos/README-gya.md`, `docs/10-planes/PENDIENTES.md`) actualizados.

### Removed

- `docs/DESIGN-SYSTEM-PLAN.md` (recuperable con `git show 1537ee1:docs/DESIGN-SYSTEM-PLAN.md`), `docs/gya/manual-de-marca.md` y `docs/gya/reglas-rapidas-kit.md` (no estaban commiteados; su contenido está fusionado en el documento único).

## [2026-11-08] - Purga de documentación

### Added

- **`docs/10-planes/PENDIENTES.md`**: única lista viva de trabajo abierto (seguridad, calidad, presupuesto, producto, observabilidad y acciones externas).
- **`docs/archivo/`**: planes con estado desactualizado (04, 12 y 13), con aviso de archivado.

### Changed

- **`docs/README.md`**: de 256 líneas con árbol y grafo a un índice corto en tablas.
- **Referencias**: `02_AI_HANDOFF`, `03_AGENTS`, `07_BACKEND_IMPLEMENTATION` y `diplomado/README` apuntan a los documentos vigentes.

### Removed

- Planes cumplidos o sustituidos: 15, 16, 17, 18, 19 y `PLAN-DISENO`. Recuperables con `git show 1537ee1:docs/<archivo>.md`.

## [2026-11-08] - Flujo de presupuesto del usuario, fases A–D (`docs/21_PLAN_FLUJO_PRESUPUESTO.md`)

### Added

- **Kit de marca (`docs/gya/`)**: manual de marca, 6 conceptos de hoja, 4 presupuestos reales como base de fixtures y logo en `apps/web/public/brand/`.
- **`/presupuesto` con varias partidas**: ambiente, sistema, medidas, cristal, aluminio e instalación por partida; resumen estimado en vivo; validación por campo (Zod); pantalla de éxito con número `GYA-AAAA-XXXX` y enlace a WhatsApp; enviar solicitud separado de imprimir.
- **Catálogo de 6 sistemas**: `Acústica` y `PVC abatible` (precio por definir; el total se marca como referencial).
- **Simulador → presupuesto**: `QuotePrompt` pasa `?sistema=` y `/presupuesto` lo preselecciona.
- Tests nuevos `quote-summary` y `quote-form-schema` (escritos, sin ejecutar).

### Changed

- `params` de `presupuestos_solicitados` pasa a `{ version: 2, items }` (sin cambios en `firestore.rules`).
- `AGENTS.md`: catálogo de 4 a 6 sistemas.

### Removed

- QR de la hoja impresa (apuntaba a una ruta que no lo leía) y `QuoteConfigPanel.tsx` (reemplazado por `QuoteLinesPanel.tsx`).

## [2026-11-08] - Normalización de Documentación, Higiene y Fases 0 & 5 (`docs/20_PLAN_TRABAJO_ANALISIS_FASES.md`)

### Changed

- **Guía de Desarrollo (`docs/03-arquitectura/GUIA-DESARROLLO.md`)**: documentado el flujo oficial de validación, commit y despliegue (`pnpm run typecheck && pnpm run build` -> `git commit` -> `pnpm run deploy:hosting`).
- **README Principal (`README.md`)**: corregida la mención a la tienda online (`/tienda`, `/tienda/checkout`, `features/tienda`); agregadas las rutas de tienda y cuenta (`/mi-cuenta`) al catálogo de rutas principales.
- **Índice Canónico de Documentación (`docs/README.md`)**: indexados los documentos 14 al 20 (incluyendo `18_REPORTE_PLANES_PENDIENTES.md`, `19_CHECKLIST_EJECUCION_PENDIENTES.md` y `20_PLAN_TRABAJO_ANALISIS_FASES.md`) y el contenido de `docs/diplomado/` (temario, brochures, GOL archivado y materiales de sesión).
- **Arquitectura y Contexto de Agentes (`AGENTS.md` y `docs/03-arquitectura/ARQUITECTURA.md`)**: documentada la estructura de capas `screens/` (vistas PascalCase) y `components/ui/` (primitivas de Chakra UI v3) junto al módulo `features/tienda/`.
- **Plan de Trabajo (`docs/20_PLAN_TRABAJO_ANALISIS_FASES.md`)**: actualizadas a estado completado la Fase 0 (limpieza y control de workflows) y la Fase 5 (documentación e higiene).

### Removed

- **Archivo de log residual**: eliminado `firestore-debug.log` de la raíz del repositorio.

---

## [2026-11-03] - Cierre del plan de pendientes (`docs/19_CHECKLIST_EJECUCION_PENDIENTES.md`)

### Added

- **Auth y RBAC** (`dd9b246`, `995ee90`): hook `useUserProfile`, guardia `AccountRouteGuard` y ruta `/mi-cuenta`, validación de DNI (8) o RUC (11) en el registro de cliente, y `auth-service` con tests.
- **Subida de imágenes de producto a Storage** (`a2a5913`): `ImageUploadZone` en el modal de producto del inventario.
- **Tienda y carrito** (`1340b11`): rutas `/tienda` y `/tienda/checkout`, carrito con límite de stock e IGV 18 %, cross-selling. El checkout envía el pedido por WhatsApp; no se guarda en Firestore.
- **Presupuesto** (`8d6013b`): precios parametrizables en `features/presupuesto/config/pricing.ts`, QR en la hoja A4, correlativo `GYA-AAAA-XXXX` con contador transaccional y persistencia en `presupuestos_solicitados`.
- **Landings por distrito** (`b7101cb`): `/vidrieria/surco`, `/vidrieria/san-borja` y `/vidrieria/miraflores`, con metadatos y breadcrumb JSON-LD.
- **Pruebas** (`e3a42cd`, `2ae6086`): specs E2E de Playwright (reclamo, contacto, navegación) y suite de reglas de Firestore con el emulador (16 casos).
- **Configuración GCP** (`94624f9`): definiciones de alertas, uptime, BigQuery y presupuesto en `gcp/`. No verificado si están aplicadas en el proyecto.

### Changed

- **Diseño** (`32c7f75`): `colorPalette` retirado de los botones de acción, WhatsApp del menú móvil con `variant="whatsapp"`, alias de tema migrados (`border.glass`, `text.primary`, `bg.canvas`, `surface.muted`, `bg.glass`).
- **`firestore.rules`** (`dd9b246`, `8d6013b`): `dniRuc` valida 8 u 11 dígitos; `presupuestos_solicitados` y `contadores` con creación validada.
- **`AuthContext`** (`dd9b246`): el rol admin ya no se asigna por correo desde el cliente.

### Pending

- Checkout con guardado en Firestore: decisión tomada, se mantiene por WhatsApp.
- `isAdmin()` en `firestore.rules` otorga admin a correos `@gyacompany.com` verificados: pendiente de decisión.
- Sentry, auditoría de reclamos y deploy: pendientes (ver checklist).

---

## [2026-11-03] - Optimización Algorítmica O(1), Purga de Peso del Repositorio y Planes 16/17 (`docs/16_PLAN_OPTIMIZACION_PESO_REPO.md`, `docs/17_PLAN_OPTIMIZACION_ALGORITMICA_COMPLEJIDAD.md`)

### Changed

- **Complejidad O(1) en rutas SSG, mapa (120 fps) e inventario/listados** (`apps/web/src/shared/utils/algorithm-utils.ts`, commit `a91a9ab`): búsquedas y resoluciones por `Map` en lugar de iteraciones lineales.
- **Plan 17** (`docs/17_PLAN_OPTIMIZACION_ALGORITMICA_COMPLEJIDAD.md`): auditoría de complejidad de los 311 archivos `.ts`/`.tsx` de `apps/web/src/`, con catálogo de operaciones lineales y su ruta de optimización.

### Removed

- **Plan 16 de peso del repo** (`docs/16_PLAN_OPTIMIZACION_PESO_REPO.md`): eliminación de imágenes sin uso en `apps/web/public/images` (≈ -23 MB).

---

## [2026-11-02] - Optimización Integral de SEO Técnico, Sitelinks, Copywriting/Storytelling y Ecosistema Google (`docs/09-seo-y-contenido/SEO-TECNICO-Y-METRICAS.md`)

### Added

- **Grafo JSON-LD con `SiteNavigationElement` (`#sitelinks`), `CreativeWork` y `WebApplication`** (`apps/web/src/shared/utils/seo-utils.ts`): `getCompanyJsonLd()` ahora incluye un nodo `ItemList` de `SiteNavigationElement` con las 8 rutas prioritarias para Google Sitelinks (`/servicios/ventana`, `/servicios/mampara`, `/servicios/baranda`, `/servicios/techo`, `/servicios/ducha`, `/presupuesto`, `/contacto`, `/blog`), además de `contactPoint`, `knowsAbout`, `getProjectJsonLd()` y `getWebAppJsonLd()`.
- **Motor unificado `buildPageMetadata()`, `cleanSeoTitle()` y `resolveSeoImageUrl()`** (`apps/web/src/shared/utils/seo-utils.ts`): centraliza `title`, `description`, `alternates.canonical`, `openGraph` (incluyendo `og:image`), `twitter` y normalización de URLs de imagen en todas las rutas públicas y schemas JSON-LD, eliminando la duplicación del sufijo `| Glass & Aluminum Company S.A.C.`.
- **Web App Manifest (`apps/web/src/app/manifest.ts`)**: genera `/manifest.webmanifest` estático con colores e íconos oficiales.
- **Conexión con Google Analytics 4 (`G-TY0NJP1S81`), GTM y Search Console**:
    - `apps/web/src/shared/lib/analytics.ts` y `apps/web/src/shared/components/Analytics/GoogleMetricsProvider.tsx` inicializan Firebase Analytics en cliente y registran vistas de página y eventos SEO.
    - `apps/web/src/app/layout.tsx` soporta `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION` y directivas `max-image-preview: "large"`.
    - `firebase.json` actualiza la cabecera `Content-Security-Policy` para permitir `googletagmanager.com`, `google-analytics.com` y `firebaseinstallations.googleapis.com`.
- **Blindaje `noindex` en rutas internas y shells CSR**: nuevos `layout.tsx` en `/admin`, `/servicios/ver` y `/proyectos/ver`, más `robots: { index: false }` en `/auth` y `/not-found`.

### Changed

- **`apps/web/src/app/robots.ts`**: se eliminó `/_next/` de `disallow` (permitiendo a Googlebot renderizar CSS/JS), se bloquearon `/admin/`, `/auth/`, `/design-system*`, `/servicios/ver` y `/proyectos/ver`, y se añadieron reglas explícitas para bots de búsqueda IA (`OAI-SearchBot`, `ChatGPT-User`, `Claude-SearchBot`, `Claude-User`, `PerplexityBot`) y bloqueo de `Bytespider`.
- **`apps/web/src/app/sitemap.ts`**: incluye `/presupuesto` y `/simulador-ai`, asigna prioridad `0.9` a los 5 servicios clave de Sitelinks, resuelve `lastModified` real desde Firestore e incorpora **Image Sitemap** (`images`) en servicios, blog y proyectos escapando entidades XML (`&amp;`) en `toSitemapImageUrl()` para URLs de Firebase Storage con query params (`?alt=media&token=...`).
- **`apps/web/src/widgets/Footer/Footer.tsx` y `serviceMappers.ts`**: enlaces semánticos `<nav>` + `<Link>` a los 5 servicios principales de Sitelinks, dirección física `Av. Los Fresnos 1250 - La Molina` en el pie de página y diccionario `SERVICE_SEO_FALLBACKS` para los 10 servicios.
- **Documentación sincronizada**: `docs/09-seo-y-contenido/SEO-TECNICO-Y-METRICAS.md`, `docs/15_LEVANTAMIENTO_OBSERVACIONES_AUDITORIA.md`, `docs/09-seo-y-contenido/MANUAL-SEO-LOCAL.md` (guía paso a paso de Search Console y Google Business Profile con cuenta `luis.j.cueva@gmail.com`), `docs/09-seo-y-contenido/SEO-JERARQUIA.md` y `docs/09_PLAN_SEO_CONTENIDOS.md`. _(Estado actual verificado del repo: **60 rutas estáticas generadas / 56 archivos `.html`** en `apps/web/out/`, **19 archivos de test unitarios** en `apps/web/tests/unit/` y **147 pruebas** en `apps/functions/`)._

### Removed

- Plantillas HTML residuales de Firebase CLI en `apps/web/public/index.html` y `apps/web/public/404.html`.

---

## [2026-11-02] - Rediseño UX/UI, contrato API y correos (rama `feat/ux-ui-2026-11-02`)

Desplegado el 2026-11-02: `functions` (`submitReclamo`, `submitContacto`, `checkStatus`) y `hosting` (https://gya-app-4c8a9.web.app).

### Added

- **Contrato frontend ↔ backend** (`80b9dad`): `docs/08-seguridad-y-backend/api/openapi.json` (OpenAPI 3.1) se genera desde los schemas Zod del backend con `pnpm run contract:generate` (`scripts/generate-openapi.cjs`). Guía en `docs/08-seguridad-y-backend/api/README.md`. Dos tests lo protegen: `apps/functions/test/openapi.test.js` (el archivo no puede quedar desactualizado) y `apps/web/tests/unit/api-contract.test.ts` (el schema del frontend debe cumplir los límites del backend).
- **Backend guarda** `nombrePadreMadre` (obligatorio para menores), `aceptaTerminos` y `autorizaEmail`; los dos consentimientos son obligatorios (`true`). Antes se pedían en el formulario pero se perdían.
- **`MediaCard`** (`apps/web/src/shared/components/Card/MediaCard.tsx`, `79feb15`): base compartida de `ServiceCard` y `ProjectCardContent`. Borde limpio (sin fondo negro en las esquinas), un solo gesto de hover y `GLASS_FALLBACK_CSS` (`shared/constants/layout.ts`) para `prefers-reduced-transparency`.
- **`FormCard`** (`features/reclamation-book/components/FormCard.tsx`, `1c81a9e`): tarjeta que envuelve cada sección del libro de reclamaciones.
- **Correos rediseñados** (`bf73c7b`, `e39f977`): layout compartido `apps/functions/src/templates/emailLayout.js` con logo por URL pública (`https://gyacompany.com/logovcr.png`, PNG porque Gmail/Outlook no muestran SVG), caja de código, pie con datos de la empresa. Los 4 correos (reclamo y contacto, empresa y cliente) lo usan. La hoja de reclamación muestra tutor y consentimientos; el monto sale como `S/. 1,250.50`.
- Indicador de scroll (chevron flotante) en el hero en lugar de los botones "Explorar Servicios" y "Ver Portafolio de Obras" (`3752f84`).

### Changed

- **Límites del frontend alineados con el backend** (`packages/shared/src/schemas/reclamation-schema.ts`): `pedido` mínimo 10, `numeroDocumento` 6-15 alfanumérico, `domicilio` hasta 300, `descripcionBien` hasta 500, teléfono con regex, `< > { }` prohibidos, consentimientos `z.literal(true)`.
- Formulario del libro de reclamaciones: campos `variant="outline"` como en `/design-system`, botón de enviar responsive, zona de evidencias a ancho completo, aviso legal con borde de marca.
- `pnpm run dev` usa **Turbopack** (se quitó `--webpack`): `Ready` de ~1.0 s a ~0.5 s y primera compilación de `/` de ~20 s a ~6 s en frío (`965b026`). `build` sigue con `--webpack`.
- `publicRest.ts`: en desarrollo el caché de lecturas de Firestore dura 5 min con stale-while-revalidate; producción y build no cambian.
- Raíz del repo ordenada: los `.md` y planes pasan a `docs/` (`28379a2`). `.gitignore` consolidado (`b7bc43f`).
- Colección Postman: el payload "válido sin captcha" incluye los consentimientos.

### Fixed

- Marco negro del navegador al hacer clic en el mapa de Google y solapamiento del botón de recentrar con el panel de la sede en móvil (`9da0f97`).
- Sombra de hover de las tarjetas (`var(--chakra-shadows-card-lift)` no existía; ahora `cardLift`).
- Correo a la empresa desbordaba la pantalla en móvil por valores sin espacios; dirección del pie corregida a **Av. Los Fresnos 1250 - La Molina** (`e39f977`).
- Script `clean` de la raíz (`pnpm -r --if-present run clean`).

### Removed

- Logs `logger.debug` que serializaban todos los proyectos en cada render (`ec199e9`) y el reexport sin uso `shared/utils/constants.ts` (`7d992ed`).

### Notas operativas

- **Despliegue de functions:** `apps/functions/.env` (local, ignorado por git) define `RESEND_API_KEY`, `ADMIN_EMAIL` y `RECAPTCHA_SECRET_KEY`, que las funciones ya leen como secretos de Secret Manager. Cloud Run rechaza el despliegue con "Secret environment variable overlaps non secret environment variable". Apartar el archivo durante `firebase deploy` y restaurarlo después (o renombrarlo a `.env.local`, que solo cargan los emuladores).
- **Datos vigentes de la empresa:** dirección Av. Los Fresnos 1250 - La Molina, WhatsApp 974 278 303, correo acueva@gyacompany.com. La Ficha RUC de SUNAT (2022) está desactualizada; no usarla como fuente.
- **Colección `libro_de_reclamaciones`:** filtrar por fecha con `createdAt`. El último registro previo era del 2026-08-17; el 2026-11-02 se registró y verificó en producción la queja `GYA-REC-2026-LK3SG3` (ambos correos `SENT` vía Resend y consulta `200 OK` en `checkStatus`). Los documentos anteriores al 2026-10-29 tienen como ID el código de Resend y pueden traer campos extra (p. ej. `recaptchaToken`).
- **Reglas `firestore.rules` optimizadas y desplegadas:** `isAdmin()` evalúa claims y correo `@gyacompany.com` en el JWT antes de leer `/users/{uid}` (ahorro de lecturas por cortocircuito), y permite al admin leer y actualizar el estado (`status`, `updatedAt`, `adminNotes`) en `libro_de_reclamaciones` y `contact_submissions` manteniendo `create, delete: if false` desde cliente.
- **Colecciones Postman (`apps/web/tests/postman/`):** actualizadas al contrato vigente (casos de `Queja`, validación de consentimientos obligatorios `400 Zod`, `checkStatus` `200 OK` con `GYA-REC-2026-LK3SG3`, y auditoría de reCAPTCHA v3 + cabeceras HTTP). Guía replicable para otros formularios en `docs/08-seguridad-y-backend/api/README.md`.
- Pruebas: 147 del backend (`pnpm run test:functions`) y 61 del frontend relacionadas con reclamaciones y contrato.

### Pendiente

- Replicar el protocolo de actualización y prueba E2E (`docs/08-seguridad-y-backend/api/README.md`) en los demás formularios (`/contacto`, `/presupuesto`).
- Rotar `RESEND_API_KEY` y `RECAPTCHA_SECRET_KEY` (quedaron expuestas en una conversación).
- Purga de archivos: `scripts/`, `docs/diplomado/`, `.gemini/`, `.agents/` y planes antiguos de `docs/` (decisión del responsable). Hay un PDF de la Ficha RUC sin rastrear en `docs/08-seguridad-y-backend/api/`.
- Revisar en navegador el modo oscuro del formulario, los selects, y los botones flotantes que se superponen con el mapa en móvil.

## [2026-11-02] - Pulido del Aura Design System

### Design system aplicado a toda la página

- Aplicado por fases a widgets, home, servicios, proyectos, blog, contacto, legal, presupuesto, auth, simulador AI y admin (seis commits `refactor(...)`).
- `transition="all"`: 28 → 0. `colorPalette`: 83 → 39 (los botones ya usan `variant` del tema; quedan Badges y marcas de identidad como YAPE/PLIN). Íconos Lucide sin `flexShrink`: 111 → 48. Paddings fijos de card: 189 → 148 (los pequeños se dejaron). Texto de 10-11px: 4 → 0.
- Nuevo `AdminRowActions` compartido por `ServiceAdminTable` y `ProjectAdminTable`.
- `BlogCard` y `BlogPostView` con revelado sincronizado de imagen; `BlogList` precarga portadas.
- `/servicios/[slug]`: preload de la primera foto de la galería y miniaturas con prioridad baja (primera foto pedida a los 84 ms en lugar de 924 ms).
- Pendiente: colores `rgba`/hex sin token equivalente (97), `IconButton` de chips en admin menores de 44px y avisos de fast-refresh en `ImageReveal.tsx` y `Gallery.tsx`.

### Responsive (móvil, tablet, desktop)

- Componentes base del showcase (`ShowcaseCard`, `ShowcasePanel`, `ShowcaseStack`, `SubsectionLabel`) y constantes `RESPONSIVE_GRIDS` / `TOUCH_MIN`.
- Secciones de `/design-system` con padding, gaps y tamaños responsive; Overlays fusionados en una card "Feedback y Overlays".
- `ServiceCard`, `ProjectCardContent` y `ClientCard`: badges `xs`, tracking responsive y `lineClamp` en títulos.
- `AdminNav` en una fila con scroll horizontal; `AuraDesktopNav` con `h` 44px en móvil.
- Galería (`GalleryViewer`, `GalleryThumbnails`, botón cerrar de `Gallery`): botones de 44px y miniaturas con scroll horizontal.

### Performance

- `useImageReveal` / `ImageRevealSkeleton` (`shared/components/Image/ImageReveal`): skeleton de la misma medida y revelado sincronizado (foto, degradado y textos) con timeout de 7 s.
- `useImagePrefetch`: precarga de portadas en caché.
- Revelado sincronizado aplicado en servicios, proyectos y clientes.
- Nuevo showcase "Revelado sincronizado de imagen" en `/design-system` con demo interactiva y reglas del patrón.

### Added

- Variantes de botón `whatsapp` y `brand` en el tema.
- `_focusVisible` y `_disabled` en el botón base.
- `<Toaster />` montado en `app/Providers.tsx`.
- En `/design-system`: estados loading/disabled, `Textarea`, `Tooltip`, `Drawer`, `Toast`, catálogo de `Badge`, `Tabs` y swatches de `text.heading`, `text.body`, `text.muted` y `ring.primary`.

### Changed

- Showcase `/design-system` sin `colorPalette="blue"`; botones con variantes del tema.
- Etiquetas tipográficas corregidas y contenido alineado al catálogo oficial (sin DVH, grosores ni "Acero Inox").
- Wrapper `components/ui/button.tsx` acepta las variantes `whatsapp` y `brand`.
- Alias `border.glass`, `bg.glass`, `text.primary`, `bg.canvas`, `surface.muted` y `border.slate` marcados `@deprecated`.

### Removed

- Tokens sin uso `border.slateStrong`, `text.slate` y `text.slateStrong`.

## [2026-10-30] - Mantenimiento posterior

### Removed

- Rutas de listado `/servicios` y `/proyectos` (commit `752a5fe`). Quedan las rutas de detalle `/servicios/[serviceSlug]`, `/servicios/ver` y `/proyectos/ver`.

### Changed

- `ThemeToggle` homologado con `FloatingWhatsApp` (commit `752a5fe`).
- Carga de Google Maps con `loading=async` (commit `448d8ea`).
- Actualización a TypeScript 6.0.3 y React 19 (commit `833547d`).

## [2026-10-30] - Sincronización documental con el código

### Changed

- Conteos corregidos en README, `docs/README.md`, `docs/03-arquitectura/HANDOFF-IA.md`, `docs/03_AGENTS.md` y `docs/04_PLAN_DE_TRABAJO.md`: **60 páginas** prerenderizadas (verificado con `pnpm run build`) y **18 archivos / ~129 casos** de test unitarios en `apps/web/tests/unit/`.

## [2026-10-30] - Unificación de Estilos en Chakra UI v3, Despliegue de Reglas y Showcase Canónico

### Added

- **Aura Design System Showcase (`/design-system`)**: Pantalla modular completa con componentes y tokens reales de producción (`AuraDesktopNav`, `AdminNav`, `ServiceCard`, `ProjectCardContent`, `ClientCard`, `Field`, `NativeSelect`, `Gallery`, `Dialog`, `Table`, `DataList`). Soporta alternancia interactiva de modo claro/oscuro en tiempo real con `ColorModeButton`.
- **Tokens Semánticos Oficiales**: Registrados formalmente en `theme/index.ts`: `brand.primary`, `bg.surface`, `border.subtle` y `status.dangerBorder`.

### Changed

- **Unificación de CSS en Chakra UI v3**: Se removió la dependencia externa `framer-motion` del cliente (`@gya/web`), reduciendo el bundle en ~35 KB. Animaciones migradas a transiciones nativas y keyframes de hardware en `StoreSection.tsx` y `VisualViewer.tsx`.
- **Limpieza de `Providers.tsx`**: Removido el bloque manual `<Global styles={...} />` de `@emotion/react` y `<LazyMotion>`; keyframes globales movidos a `global.css`.
- **Despliegue de Seguridad**: `firestore.rules` y `storage.rules` desplegadas exitosamente a producción (`firebase deploy --only firestore:rules,storage`).

## [2026-10-30] - Firebase como única fuente de servicios y proyectos

### Added

- `scripts/migrate-to-firebase.mjs`: migración ejecutada en producción (10 servicios, 14 proyectos, 137 imágenes en Storage, con FAQ, SEO y álbum por sistema).
- `apps/web/src/shared/api/firebase/publicRest.ts`: lectura de Firestore en build para `generateStaticParams`, metadata, JSON-LD, sitemap y `initialData`.

### Changed

- Las páginas públicas usan los datos de build como `initialData` y se refrescan desde Firestore en el cliente; las lecturas usan `*FromServer`.

### Removed

- Datos locales de servicios y proyectos, el seed del admin y 640 imágenes (`public/images` 74 MB → 7,8 MB; `src/assets` 139 MB → 19 MB).

### Pendiente

- Desplegar reglas de Firestore y Storage, asignar el claim `role=admin` al admin y desplegar Hosting.

## [2026-10-30] - Migración a Monorepo pnpm, Firestore en el Frontend Público y Reglas Admin

### Added

- **Monorepo pnpm**: `apps/web` (`@gya/web`, Next.js con export estático a `apps/web/out`), `apps/functions` (`@gya/functions`, Firebase Functions v2) y `packages/shared` (`@gya/shared`: `companyData`, `SITE_URL`, `CompanyInfo`). Commit `522b52a`.
- **Páginas públicas desde Firestore**: `/servicios` y `/proyectos` leen de Firestore en cliente con skeletons y fallback local (hooks `useServices`/`useService`/`useProjects`/`useProject` y `shared/hooks/data/useAsyncResource.ts`). Rutas de detalle en cliente: `/servicios/ver?slug=` y `/proyectos/ver?id=`.
- **Prueba de reglas con emuladores**: `apps/web/tests/rules/rules-smoke.sh`.
- **Componentes comunes de modales admin** en `features/admin/components/form`.

### Changed

- **Reglas de seguridad**: `firestore.rules` y `storage.rules` con escritura solo para administradores (más estricta que el plan original).
- **CSP de Firebase Hosting**: ampliado para permitir Firestore, Auth y Storage (`firebase.json`).
- **Unificación de datos**: `SITE_URL` único; dirección única "Av. Los Fresnos 1250 - La Molina"; RUC único `20606432870`; contacto (`salesEmail`, `whatsappDisplay`) centralizado en `companyData`.
- **Tema**: tokens de color de estado en el tema.
- **Pantallas divididas**: admin, simulador y presupuesto separadas en componentes más pequeños; constantes en `shared/constants`.
- **Arquitectura FSD**: `AdminRouteGuard` en `features/auth`, `seedData` en `features/admin/seed`, `clientsRepository`/`usersRepository` en `shared/api/firebase`.
- **Nombres PascalCase** para componentes y pantallas (`Providers.tsx`, `ContactPageClient`, `FloatingWhatsApp`, `screens/Blog|Error|Home|Legal|Services|Projects`).

### Fixed

- **Purga de imágenes basura y duplicados**, y eliminación de three.js obsoleto (commit `a7c3e1a`).
- **Dirección y SEO**: centralización de `SITE_URL` y unificación de la dirección (commit `f9e3781`).

### Pendiente

- Probar admin y páginas públicas en navegador con emuladores y con Firestore apagado.
- Reglas, hosting y datos **no desplegados** aún.
- Esquemas Zod y configuración de ESLint aún no extraídos a `packages/shared`.
- Alinear la versión de pnpm de CI (workflows con pnpm 11; lockfile generado con pnpm 12).

## [2026-10-29] - Puesta Operativa de Backend, Resend API Key y Blindaje Serverless

### Added

- **Pruebas de Integración y Errores HTTP**: Agregados `functions/test/captcha.test.js` y `functions/test/httpErrors.test.js` ampliando la suite a **141 tests unitarios**, todos pasando al 100% con `node:test`.
- **Soporte y Blindaje IPv6**: Agrupamiento por subred `/64` (`rateLimitKey`) en `functions/src/guards/rateLimit.js` evitando dispersión de buckets en Firestore.
- **Validación Automatizada con Newman**: Ejecución exitosa de la colección `tests/postman/GYA_Company_API.postman_collection.json` contra producción (9 requests, 23 aserciones, 0 fallos).

### Changed

- **API Key de Resend en Firebase Secret Manager**: Actualizada a la **Versión 3** (`RESEND_API_KEY`) y verificada contra el dominio verificado `gyacompany.com`.
- **Despliegue Completo de Cloud Functions (Node.js 22)**:
    - `submitReclamo`: Actualizada y desplegada con vinculación a la versión activa del secreto.
    - `submitContacto`: Actualizada y desplegada con vinculación a la versión activa del secreto.
    - `checkStatus`: Actualizada y desplegada.
- **reCAPTCHA v3 Hardening**: Envío seguro de credenciales mediante el cuerpo del POST (`application/x-www-form-urlencoded`) y timeout preventivo con `AbortSignal.timeout(5000)`.
- **Protección de Privacidad (PII en Logs)**: Eliminación de correos personales en `logger.warn` dentro de `reclamoService.js` y `contactoService.js`.

### Fixed

- **Subsanación de Test Roto**: Corregido payload de `crearReclamoPayload` en `functions/test/httpErrors.test.js` completando los campos obligatorios de Zod (`tipoDocumento`, `domicilio`, `tipoBien: "producto"`).
- **ESLint en `functions/`**: Subsanados 3 errores (`new-cap`, `quote-props`) y advertencia `max-len` (0 errores, 0 warnings).
- **Conflicto de Secretos en Cloud Run**: Documentado y solventado el solapamiento de variables locales de entorno con Secret Manager durante el despliegue.

## [2026-10-29] - Sincronización de documentación con el estado real del código

### Added

- **`functions/README.md`**: guía de arquitectura del backend (capas, flujo de un reclamo, tabla de funciones, modelo de datos, despliegue y cómo agregar una función nueva).
- **Pruebas automatizadas** con `node:test`: 120 pruebas en `functions/test/` (`cd functions && npm test`), con dobles de Resend, Firestore y reCAPTCHA.
- **Colecciones de Postman** actualizadas al contrato actual del backend en `tests/postman/` (commit `61af7db`).

### Changed

- **Documentación técnica sincronizada**: `docs/03-arquitectura/ARQUITECTURA.md` (estructura real de directorios, FSD parcial sin `entities/`, tema en `src/shared/providers/theme/index.ts`), `docs/03-arquitectura/GUIA-DESARROLLO.md` (variables de entorno según `.env.example` y `src/shared/config/env.ts`, scripts reales), `docs/08-seguridad-y-backend/BACKEND-IMPLEMENTACION.md` y `docs/08-seguridad-y-backend/SEGURIDAD-BACKEND.md` (las 3 funciones `submitReclamo`, `submitContacto` y `checkStatus`, rate limit, CORS, validación Zod, captchas y sanitización).
- **Documentos SEO sincronizados**: `docs/09_PLAN_SEO_CONTENIDOS.md`, `docs/09-seo-y-contenido/SEO-JERARQUIA.md` (nuevo bloque de estado y tabla ruta → title real) y `docs/09-seo-y-contenido/MANUAL-SEO-LOCAL.md` contrastados con `sitemap.ts`, `robots.ts`, `seo-utils.ts` y los 10 posts del blog.
- **READMEs de módulos y skill `gya-cms`**: rutas y componentes corregidos según los archivos existentes.
- **Rutas absolutas de Windows** de este changelog convertidas a texto de código.
- **Runtime de Cloud Functions**: migración de `nodejs20` a `nodejs22` en `firebase.json` y `functions/package.json` por el retiro de Node.js 20 (2026-10-30). Desplegado el 2026-10-29: `submitReclamo`, `submitContacto` y `checkStatus` corren en `nodejs22` (ver `docs/08-seguridad-y-backend/SEGURIDAD-BACKEND.md` sobre el conflicto de `RECAPTCHA_SECRET_KEY` en el despliegue).
- **Backend reorganizado en capas** (`functions/src/`: `http/`, `guards/`, `schemas/`, `services/`, `adapters/`, `templates/`, `config/`). `functions/index.js` solo inicializa `firebase-admin` y exporta; `emailSender.js` y `mathCaptchaValidator.js` quedan como shims de compatibilidad (commit `db5ab7e`). **Desplegado el 2026-10-29.**
- **Reclamos y consultas: se guardan primero** en Firestore con código propio `GYA-REC-AAAA-XXXXXX` / `GYA-CON-AAAA-XXXXXX`, y después se envían los dos correos en paralelo. Antes el código era el ID de Resend y el correo al administrador llevaba el marcador `TEMP_ID` (commit `f565e53`). **Desplegado el 2026-10-29.**
- **Rate limit por función** en transacción de Firestore: `submitReclamo` 8, `submitContacto` 8 y `checkStatus` 30 por IP cada 15 minutos, con campo `expireAt` para TTL (la política debe activarse en la consola) (commit `de58565`). **Desplegado el 2026-10-29.**
- **Reglas de Firestore y Storage endurecidas** (commit `b398036`), ya publicadas en producción: `libro_de_reclamaciones`, `contact_submissions` y `rate_limits` sin acceso desde el cliente, con cierre por defecto.
- **Dependencias de `functions/`**: aplicado `npm audit fix` (commit `a1ace1f`). Quedan 11 vulnerabilidades de producción (1 alta y 10 moderadas), pendientes de una actualización mayor.

### Fixed

- **IP del cliente**: ya no se toma el primer valor de `X-Forwarded-For`, que controla el cliente, sino la entrada que añade la infraestructura (`TRUSTED_PROXY_HOPS = 1`). **Desplegado el 2026-10-29.** Confirmado que un `X-Forwarded-For` forjado no evade el límite; falta confirmar en el log que la IP resuelta es la pública real.
- **Rate limit fail-open**: `submitReclamo` y `submitContacto` responden 503 si Firestore falla, en lugar de dejar pasar la petición. `checkStatus` conserva el modo abierto a propósito. **Desplegado el 2026-10-29.**
- **Marcador `TEMP_ID`** eliminado del correo al administrador: el correo lleva el código real. **Desplegado el 2026-10-29.**
- **Errores internos**: los fallos de persistencia responden un mensaje genérico y el detalle queda en el log. Los handlers aún devuelven `error.message` para otras excepciones (pendiente, ver `functions/README.md`).

### Removed

- **Configurador 3D de ventanas** (commit `2ca4f3e`, 2026-08-26): eliminados `VentanaConfigurador3DCard.tsx`, `components/configurador3d/`, `src/features/services/data/ventanas-catalogo.json` y `scripts/optimize-images.mjs`; la dependencia `three` fue retirada de `package.json`. Las entradas históricas que describen el simulador 3D reflejan el estado de su fecha.

### Notes

- Los sistemas oficiales de ventanas son 4: Nova, Serie 25, Serie 35 y Serie 62.
- `PLAN_OPTIMIZACION.md` fue eliminado en el commit `a743595` (2026-07-24); `ARCHITECTURE.md` y `AI_HANDOFF.md` son hoy `docs/03-arquitectura/ARQUITECTURA.md` y `docs/03-arquitectura/HANDOFF-IA.md`.
- Último build verificado: 55 páginas prerenderizadas.

## [2026-08-25] - Unificación Oficial de Ventanas 3D, Layout 65/35 & Optimización de Documentación

### Added

- **Simulador 3D Puro**: Transformación del card `VentanaConfigurador3DCard` en un simulador visual técnico interactivo Three.js de vanos, perfiles y cristales.
- **Independencia de los 4 Sistemas**: Habilitación permanente de los 4 sistemas oficiales (`Sistema Nova`, `Serie 25`, `Serie 35`, `Serie 62`) para todos los tipos de ventana (`Corrediza`, `Proyectante`, `Batiente`, `Luz Fija`).
- **Sección Adicional**: Incorporación de acabados especiales (`Arenado` translúcido y `Diseño según cliente`) reflejados en tiempo real en los shaders PBR de Three.js.
- **Base de Conocimiento para LLMs**: Creación y optimización de `AGENTS.md` para asistentes de IA y modelos locales (Gemma 3/4, Qwen 2.5, DeepSeek).

### Changed

- **Proporción y Altura Compacta**: Configuración del visor 3D al 65% de ancho y panel de controles al 35% de ancho, con una altura estándar sincronizada de `460px` alineada con la galería y la ficha técnica.
- **Integración de Cabecera en Visor 3D**: Reubicación del título `"Ventana 3d"` y el badge dinámico de tipología como un overlay glassmorphism en el visor Three.js.
- **Ocultamiento de Navbar en Servicios**: Ocultamiento automático del navbar flotante de escritorio en rutas `/servicios/*` para una experiencia inmersiva.
- **Limpieza de Tipos de Vidrio**: Normalización estricta a 3 tipos (`Crudo`, `Laminado`, `Templado`) sin etiquetas de grosor redundantes.

### Added

- **Extracción de Catálogos Técnicos**: Incorporación de geometrías de perfiles extruidos precisos para carpintería de aluminio. Catálogo alineado a 4 sistemas oficiales: Nova, Serie 25, Serie 35 y Serie 62.
- **Dimensiones Paramétricas (W x H) y Selector de Sistemas**: Sliders interactivos para ancho y alto con recálculo en tiempo real, presets de vanos arquitectónicos y selector de 6 sistemas de ventanas. [Nota 2026-10-29: los sistemas oficiales son 4 — Nova, Serie 25, Serie 35 y Serie 62].
- **Ficha Técnica en Vivo & Cotizador WhatsApp**: Desglose dinámico de materiales en tiempo real y enlace directo a WhatsApp con plantilla pre-llenada.
- **Composición 2.5D y Shaders PBR**: Shader `MeshPhysicalMaterial` con IOR 1.52 para cristal, mapeo de tonos ACES Filmic para aluminio y ambientes con imágenes reales de showroom.

## [2026-07-22] - Google Maps API Key Deployment Fix

### Fixed

- **Google Maps API Key Embebida**: Se solucionó el problema donde el entorno de producción en Firebase Hosting no reconocía la API Key de Google Maps (mostrando el mensaje "For development purposes only"). Se realizó un despliegue forzado (`deploy:hosting`) asegurando que el archivo `.env.local` fuera leído por Next.js durante la construcción estática (`next build`), inyectando correctamente la variable `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` en el bundle final.

## [2026-06-20] - Environment Recovery & Mobile Layout Fixes

### Added

- **Configuración de Entorno Real**: Recuperación y configuración del archivo `.env` (ruta local, no versionada) con API Keys de Firebase, Auth Domain, Storage Bucket, Messaging ID, App ID y Google Maps API Key reales de producción usando la sesión activa de Firebase CLI.
- **Endpoints de Producción para API**: Vinculación directa con las URLs reales de producción de las Firebase Functions (`submitContacto`, `submitReclamo`, `checkStatus`) en el entorno local.

### Changed

- **Optimización de Interfaz Móvil**: Ocultamiento del botón flotante de WhatsApp en dispositivos móviles (`display={{ base: "none", md: "flex" }}`) en `src/widgets/FloatingActions/FloatingWhatsApp.tsx` para resolver colisión y superposición con el botón del menú flotante móvil en `src/widgets/Navbar/MobileNav.tsx`. En pantallas desktop se mantiene en la esquina inferior derecha.

## [2026-04-25] - Production Routing & Reclamation Book Fixes

### Fixed

- **Firebase Static Routing**: Resolved the issue where `/libro-de-reclamacion` was falling back to the home page by enabling `cleanUrls: true` in `firebase.json`. This ensures Next.js static HTML exports map correctly to clean URLs.
- **SSR Build Integrity**: Added `"use client";` to `AuraContainer.tsx` to fix the `prerender-error` caused by importing `framer-motion` in pre-rendered pages.
- **Reclamation Page Rendering**: Fully refactored `/libro-de-reclamacion` to use `AuraContainer`, ensuring the premium dark-mode aesthetic, smooth animations, and zero CLS.
- **SEO & Search Visibility**: Integrated the "Libro de Reclamaciones" into the `seo-utils.ts` JSON-LD Knowledge Graph, improving indexing and brand authority.
- **Layout Cleanup**: Removed redundant `<br />` tags and consolidated Box containers in `ReclamationForm.tsx` for a cleaner, maintainable codebase.

## [2026-04-25] - Performance & UX Optimizations

### Added

- **Performance Plan**: Generated `PLAN_OPTIMIZACION.md` detailing the 4-phase performance execution. [Nota 2026-10-29: `PLAN_OPTIMIZACION.md` fue eliminado en el commit a743595.]
- **Git Hooks**: Implemented a `.git/hooks/pre-commit` script to enforce FSD compliance, 100% type safety, and zero linting errors prior to any commit.

### Changed

- **Algorithm Optimization (O(1))**: Refactored array search algorithms (`Array.find()`) in `projectService.ts`, `serviceService.ts`, and `blogService.ts` to utilize HashMaps (`Map`) for instant `O(1)` data retrieval.
- **React Memoization**: Applied `React.memo` and `displayName` to heavily reused components like `GlassCard.tsx` and `AuraHeader.tsx` to eliminate unnecessary DOM re-renders.
- **Lazy Loading (Code Splitting)**: Integrated `next/dynamic` into `Gallery.tsx` to defer the loading of heavy Framer Motion components until they enter the viewport, radically shrinking the initial JS bundle.
- **LCP Asset Optimization**: Replaced `priority` with `loading="lazy"` on below-the-fold assets (e.g., Footer logo) to prioritize bandwidth for critical above-the-fold content.
- **UX Layout Sync (Zero CLS)**: Synchronized the skeleton loading state of `/proyectos/[id]` with its final rendered state, eliminating Cumulative Layout Shift during data hydration.
- **UX Breathing Room**: Increased the vertical gap dynamically (`gap={{ base: 3, md: 6 }}`) inside `ItemGridLayout.tsx` and `AuraHeader.tsx` to provide better visual separation between main headings and descriptions.

## [2026-04-25] - FSD Architectural Alignment & Documentation

### Changed

- **FSD Architecture Implementation**: Refactored the entire project structure to strictly follow Feature-Sliced Design (FSD). Moved `layout/` to `widgets/`, and legacy `views/` to `screens/` to prevent Next.js App Router conflicts.
- **Data Decentralization**: Migrated global static data files from `src/data/` into their respective domains within `src/features/` (e.g., `features/services/data`).
- **Path Aliases Updated**: Updated `tsconfig.json` to reflect the new architecture (`@screens`, `@widgets`, `@features`, `@shared`) and globally replaced outdated imports.

### Removed

- **Dead Code & Junk**: Conducted a deep clean of the repository, removing unused files (such as `App.css`, `pdf/virtual_archivo.pdf`), empty folders, and debug `console.log` statements.

### Added

- **AI Handoff Documentation (`AI_HANDOFF.md`)**: Created a dedicated handover document (hoy `docs/03-arquitectura/HANDOFF-IA.md`) outlining the new architecture, path alias rules, and quality standards for future AI agents.
- **Technical Architecture Guide (`ARCHITECTURE.md`)**: Drafted (hoy `docs/03-arquitectura/ARQUITECTURA.md`) a comprehensive Full-Stack guide detailing the Next.js/FSD frontend approach and the Firebase (Functions, Firestore, Storage) backend and security stance.

### Security

- **Firebase Hardening**: Ensured that `storage.rules` and `firestore.rules` maintain strict zero-trust write access, relying on verified Cloud Functions for data mutations.

## [2026-04-14] - Chakra UI v3 Final Migration & Stabilization

### Fixed

- **Critical Crash (DOMTokenList)**: Fixed the `"DOMTokenList.remove: The token can not contain whitespace"` error triggered by `next-themes` and `ChakraProvider`. Updated the `ColorModeProvider` to use `attribute="data-theme"` instead of `class` to properly isolate Chakra UI's theme variables.
- **Missing Icon Components**: Restored the `Icon` import from `@chakra-ui/react` in `StoreSection.jsx` which caused a crash when attempting to render Lucide-React icons (`MapPin` & `Clock`).
- **CSS-in-JS Syntax Adherence**: Fixed internal Chakra DOM warnings by replacing all instances of standard CSS kebab-case properties `"-ms-overflow-style": "none"` with their valid camelCase representations `msOverflowStyle: "none"` in `GalleryThumbnails.jsx` and `ServicePageLayout.jsx`.
- **DOM Prop Standardization**: Prevented React reconciliation warnings by swapping `fetchPriority` (camelCase) to `fetchpriority` (lowercase standard HTML attribute) on underlying `img` tags across `GalleryViewer.jsx` and `LandingPageSection.jsx`.

### Added

- **Global Component Error Boundary (`ComponentErrorBoundary.jsx`)**: Added a global boundary wrapper across `Layout.jsx`. It locally isolates and catches sub-component React tree crashes allowing the application header/footer framework to stay alive instead of throwing a blank white screen, and exposes the specific `componentStack` trace back to the developer in Dev Mode.
- **Developer Error Overlay (`DevErrorOverlay.jsx`)**: Engineered a fixed bottom overlay panel that actively registers global DOM events like `window.onerror`, unhandled promise rejections (`unhandledrejection`), and custom `console.error` logs.

### Changed

- **Mass Codebase Linting Cleanup**: Deployed a target cleanup script eliminating un-used `useColorMode`, `Box` and `Link` imports over 23 files generated during the preceding V2 -> V3 migration. This enforced a zero-warning successful build output.
- **Deprecated Motion hooks**: Removed direct usage of Chakra's `usePrefersReducedMotion` per v3 migration protocols.

### Performance

- **Successful Production Build**: Ensured a successful Vite `pnpm run build` with `exit code 0`, optimizing heavy gallery / module assets yielding a total bundle size reduction and valid HTML generation for hoisting.
