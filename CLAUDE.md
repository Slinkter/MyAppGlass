# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

# Glass & Aluminum Company S.A.C. – Web

Vidriería de La Molina (Lima). Compra vidrio, aluminio y accesorios a proveedores, ensambla en su taller e instala. La web capta hogares; las constructoras llegan por recomendación y la web respalda esa recomendación.

Los comandos base, las reglas de negocio y las convenciones viven en `AGENTS.md`, que se importa aquí para no duplicarlo:

@AGENTS.md

## Dónde mirar

- `docs/02-marca/MANUAL-DE-MARCA.md`: manual de marca, origen del diseño.
- `apps/web/PRODUCT.md` y `apps/web/DESIGN.md`: usuarios, restricciones y sistema de diseño (se valida en `/design-system`).
- `docs/03-arquitectura/ARQUITECTURA.md`: detalle de capas y módulos.
- `docs/07-datos/catalogo/` y `docs/07-datos/data/`: catálogo, proveedores y presupuestos reales.
- `docs/10-planes/PENDIENTES.md` (trabajo abierto) y `docs/11-changelog/CHANGELOG.md` (lo terminado).
- `docs/README.md`: índice numerado de toda la documentación. El cotizador tiene `spec.md`, `plan.md` y `tasks.md` en `docs/06-presupuestos/cotizador-presupuesto/`.
- `.claude/`: skills (`design-system-ga`, `presupuestos-ga`, `docs-keeper`, `copy-vidrieria`, `qa-gates`), subagentes y hooks del proyecto.
- `docs/08-seguridad-y-backend/api/`: contrato OpenAPI entre la web y las functions.

## CI y deploy

Los comandos (pruebas sueltas, E2E, emuladores, contrato y reglas de Firestore) están en AGENTS.md §1.

- CI (`.github/workflows/ci.yml`) corre `pnpm audit` (nivel crítico), lint, `test:run`, `test:functions`, build y typecheck. Se dispara con push a `main`, `develop` y `firebase-hosting-*`, y con PR a `main` y `develop`; no corre si solo cambian archivos `.md`, `docs/`, `.agents/` o `.gemini/`.
- Los deploys son manuales: `deploy-preview.yml` y `deploy-prod.yml` (`workflow_dispatch`) o `pnpm run deploy:hosting`.

## Arquitectura: lo que no se ve en un solo archivo

- **Capas reales:** `app > screens > widgets > features > entities > shared`. En `entities` (`budget`, `client`, `order`, `product`, `project`, `quote`, `service`, `store`, `supplier`, `system`, `window`) va la lógica de dominio que comparten varias features.
- **Una feature no puede importar otra feature**, y una pantalla no puede importar otra pantalla. Lo compartido baja a `entities` o `shared`. ESLint solo detecta imports por alias (`@/features/...`), así que no uses rutas relativas para cruzar capas.
- **`src/app` es solo enrutado:** cada `page.tsx` renderiza una pantalla de `src/screens`. La lógica nunca va en `app`.
- **Export estático (`output: 'export'`, build con `--webpack`):** no hay servidor. Sin route handlers, server actions ni SSR; las imágenes pasan por un loader propio (`shared/utils/imageLoader.ts`). Las rutas dinámicas (`/servicios/[serviceSlug]`, `/proyectos/[projectId]`, `/vidrieria/[distrito]`, `/blog/[slug]`) salen de `generateStaticParams`; `/servicios/ver?slug=` y `/proyectos/ver?id=` cubren lo publicado después del build.
- **Datos:** el cliente lee y escribe en Firestore (`shared/api`, repositorios en `entities/*/api`). Las excepciones son el presupuesto formal y los formularios que atienden las functions. `/admin` (servicios, proyectos, blog, clientes, inventario, pedidos, ventas, presupuestos, sistemas, reportes) está protegido con `AdminRouteGuard`.
- **Functions (`apps/functions`):** tres endpoints HTTP (reclamos, contacto y consulta de estado; correo por Resend) que pasan por `src/guards/withGuards.js` más anti-bot y captcha, y cuatro callables del panel (`src/callable/presupuestos.js`) protegidas con `requireAdmin`.
- **Hay dos presupuestos distintos:**
  - `entities/quote`: cotizador público, `GYA-AAAA-XXXX`, que el cliente guarda en `presupuestos_solicitados`.
  - `entities/budget`: presupuesto formal del admin, `PRES-0001`, colección `presupuestos`. Desde la web solo se lee (admin); escriben las functions, que calculan totales y correlativo.
- **Cotizador (`/presupuesto`), repartido en tres capas:**
  - `entities/quote`: el motor (`lib/windowRules.ts`, `lib/quoteCalculator.ts`, `lib/quoteSummary.ts`), los precios (`config/pricing.ts`), el correlativo (`lib/quoteNumber.ts`) y la hoja membretada que se imprime (`ui/QuoteSheet.tsx`, `ui/NovaQuoteSheet.tsx`, `ui/Window2DPreview.tsx`). Los sistemas cotizables son el tipo `SystemType` de `entities/window/model`; agregar uno exige tocar ese tipo y `QUOTE_PRICING.systems` a la vez.
  - `features/presupuesto`: formulario, carrito de varias líneas (`hooks/useQuoteCart.ts`) y `services/quoteService.ts`, que reserva el número en `contadores/presupuesto-{año}` (la colección también guarda `pedidos-{año}`) y guarda en `presupuestos_solicitados/{número}` dentro de una transacción.
  - `screens/Presupuesto/PresupuestoWizardScreen.tsx`: arma el flujo; el PDF sale de `window.print()` sobre la hoja, no de una librería.
  - Un sistema sin precio confirmado lleva `pricePending: true` y se muestra como "Precio a definir". Las reglas se cubren en `tests/unit/window-rules.test.ts`, `quote-calculator.test.ts` y los demás `quote-*.test.ts`.
- **Paquetes:** `@gya/shared` (datos de empresa y schemas del contrato) lo consumen web y functions; `@gya/eslint-config` es la base de lint.

## Cómo trabajar

- Para tareas grandes, propón un plan corto antes de tocar código. Specs, planes y tareas en `.md` están bien cuando el dueño los pide o ayudan; guárdalos dentro de `docs/` en la carpeta numerada que corresponda.
- Diseño: manual de marca → componentes en `/design-system` → páginas. Antes de cambiar el diseño de páginas públicas, merge a `main` o deploy, confirma con el dueño.
- Un componente nuevo debe respetar el design system y ser mobile-first.
- Los textos deben sonar naturales y propios del rubro (vidrio y aluminio), no robóticos.
- De los proveedores solo se usan textos y datos técnicos; el resto de reglas de negocio está en AGENTS.md §3.
- En componentes no uses degradados ni emojis; las demás reglas de UI y tokens están en AGENTS.md §4.
