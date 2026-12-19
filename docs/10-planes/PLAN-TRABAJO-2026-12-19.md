# Plan de trabajo por fases (2026-12-19)

Orquestación con agentes en paralelo. Regla: dentro de una fase los agentes tocan archivos distintos; las fases se ejecutan en orden. Haiku para cambios mecánicos y acotados; Sonnet para tema, renombres masivos y medición. Ningún agente hace commit, push ni deploy. Al cerrar cada fase corre `qa-gates` (`typecheck && lint && build`).

Estado: **HECHO** = terminado y verificado; **PARCIAL** = hecho con un resto abierto; **PENDIENTE** = no iniciado o sin reportar.

## Tanda final (2026-12-19)

Verificada con typecheck, lint y build. Sin commit. Lo cerrado ya está en el changelog y se retiró de `PENDIENTES.md`.

| Tema | Estado | Nota |
| ---- | ------ | ---- |
| Zona: solo La Molina para trabajos pequeños | HECHO, con un pendiente | Obras grandes de construcción son excepción (referencia ~S/ 450.000, no se escribe en público). Solo existe `/vidrieria/la-molina`. `AGENTS.md` §3 actualizado. Obras de otros distritos visibles en Proyectos |
| Redirects 301 de surco, san-borja, san-isidro, miraflores | PENDIENTE DEL DUEÑO | Pegar en `firebase.json`, en `hosting`, la clave `"redirects"`. Sin eso dan 404 |
| Blog: usted, sin "12 años" ni Indecopi, firma completa | HECHO | Artículos ya publicados en Firestore siguen con el texto viejo; resembrar requiere autorización |
| Blog: cifras y afirmaciones técnicas | PENDIENTE | Cifras `[POR CONFIRMAR]`: 30 % ahorro energético, filtro UV 99 %, bloqueo UV 98 %. Por validar: "4 a 5 veces superior", Norma E.040, "cero mantenimiento", AISI 304/316 |
| Plazo de respuesta "24 horas hábiles"; vigencia 24 horas | HECHO | `CompanyPoliciesView` corregido de 30 días hábiles a 24 horas. Promesas sin respaldo eliminadas |
| Contraste en modo oscuro y bordes de campos | HECHO | 0 fallos en 10 rutas. Borde de campo a 3:1 (`brand.lineInput`, `border.input`); captcha con radio de campo; "Nova" ya no es coral |
| Seguimiento: errores en español, placeholder, JSON-LD, botón flotante | HECHO | JSON-LD sin `/presupuesto`; `areaServed` solo La Molina |
| Navbar de escritorio | DECIDIDO | Apagada (`SHOW_DESKTOP_NAV=false`). Queda pendiente actualizar P14 |
| Auditorías UX y UI del 2026-12-19 | PARCIAL | Cerrados los de alta y media que corresponden a esta tanda. Abiertos: UX-06, UX-09, UI-06, UI-07, UI-08 y los de severidad baja |
| Cover contra Storage; recorrido de presupuestos formales; LCP/TBT y CLS | PENDIENTE | Cover requiere orden y copia previa. Vigencia y plazos de `CompanyPoliciesView` por confirmar |

## Fase 1: limpieza segura (paralelo)

| Id | Modelo | Trabajo | Archivos | Estado |
| -- | ------ | ------- | -------- | ------ |
| 1A | Haiku | Corregir `PENDIENTES.md` (Java instalado) y `DESIGN.md` (cifra de `_hover`) | solo `docs/` y `apps/web/DESIGN.md` | HECHO. Cifra corregida: 57 `_hover={{` en 43 archivos, excepciones aceptadas por el dueño |
| 1B | Haiku | `UX-P06`: moneda de la tarjeta superior del detalle con `sheetSoles` | admin de presupuestos | HECHO. Se unificó en `WebRequestsPanel` (`sheetSoles`); `BudgetStats` y `EditableBudgetSheet` ya lo usaban |
| 1C | Haiku | Sustituir `purple.*` y `blue.*` por tokens de marca | Login, simulador, tabla de proyectos admin, `toaster` | HECHO |
| 1D | Sonnet | Llevar hex sueltos a tokens (`glass.ts`, `button.recipe.ts`, `systemVisualSpecs.ts`, `brandPalette.ts`) | tema y constantes | PARCIAL. Revisados: falsos positivos, sin cambios. Abierta la opción de mover la paleta de render de `systemVisualSpecs.ts` a `renderPalette.ts` |
| 1E | Haiku | Auditar radios de la app (solo lee) y proponer qué hacer con `xl` 28 px | ninguno | HECHO. Decisión del dueño: migrar con capturas. Se migraron 195 usos y se eliminó el token `xl` |

## Fase 2: deriva de diseño y medición (paralelo, después de la 1)

| Id | Modelo | Trabajo | Estado |
| -- | ------ | ------- | ------ |
| 2A | Sonnet | Reemplazar `_hover={{` de una sola propiedad por variantes del tema (por carpetas) | PARCIAL. Decisión del dueño: solo se crea la variante `danger` (usada en `ConfirmDialog` y `AlbumGalleryUploader`). Los 57 restantes quedan como excepciones aceptadas |
| 2B | Haiku | Levantar emulador y correr `tests/rules/firestore.rules.test.mjs` (solo reporta) | HECHO. 93/93 casos OK. Sigue abierto el recorrido completo de presupuestos formales |
| 2C | Sonnet | Capturas a 360 y 1280 px de `SplitProjectRow` y prototipos de ubicación | PENDIENTE. Tampoco hay captura antes/después de la migración de radios para revisión del dueño |
| 2D | Sonnet | Medir LCP y TBT del movimiento cinematográfico (solo reporta) | HECHO (medición base). LCP home 2992 ms, TBT ~1000 ms. Optimización pendiente |
| 2E | Sonnet | Proponer solución para `cover-480w`/`960w` (sin aplicar) | HECHO en código. Opción A aprobada por el dueño: el script genera variantes por ancho y el loader las usa. PENDIENTE: ejecutarlo contra Storage (requiere orden del dueño y copia previa) |

Hallazgo adicional de la medición: `/servicios` y `/proyectos` redirigen a anclas del home con CLS de 0.10 y 0.13. PENDIENTE.

## Fase 3: renombrado masivo (solo, después de la 2)

3A (Sonnet): Lote 3, 31 archivos kebab-case a camelCase con sus imports, en un solo agente porque toca todo el árbol. Estado: HECHO. `AGENTS.md` actualizado a `companyData`.

## Fase 4: cierre

- 4A `qa-gates`: HECHO. Typecheck, lint y build sin errores (verificado el 2026-12-19).
- 4B `observador` (resumen del diff): PENDIENTE.
- 4C `docs-keeper` (changelog y PENDIENTES): HECHO en esta pasada. Se registraron los hechos en `docs/11-changelog/CHANGELOG.md` y se actualizó `docs/10-planes/PENDIENTES.md`.

## Pendientes que quedan abiertos tras el plan

- Revisión visual del dueño de los radios migrados (capturas antes/después).
- Ejecutar la optimización de imágenes contra Storage (orden del dueño y copia previa).
- Optimizar LCP y TBT en móvil, y corregir el CLS de `/servicios` y `/proyectos`.
- Recorrido completo de presupuestos formales en el emulador.
- Capturas de `SplitProjectRow` y prototipos de ubicación (2C).

## Fuera de alcance (decide el dueño)

IGV, rol `vendedor`, negro y navbar, manual v2, datos del PDF, redirect "antiruido", P19 a P24, fotos reales, deploys.
