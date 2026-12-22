# AGENTS.md — MyAppGlass (Glass & Aluminum Company S.A.C.)

> Contexto obligatorio para agentes. Recoge lo que no se deduce leyendo un archivo suelto: orden
> real de los gates, fronteras FSD, trampas del export estático y reglas de negocio del dueño.

---

## 1. Comandos (siempre desde la raíz, siempre `pnpm`)

Monorepo pnpm (`apps/*`, `packages/*`). No usar npm/yarn en la raíz.

| Comando                     | Acción                                                                        |
| --------------------------- | ----------------------------------------------------------------------------- |
| `pnpm run dev`              | Next.js en `0.0.0.0:3000` (`@gya/web`)                                        |
| `pnpm run build`            | Export estático → `apps/web/out/` (`next build --webpack`)                     |
| `pnpm run typecheck`        | `pnpm -r --if-present` (web y functions)                                      |
| `pnpm run lint`             | Oxlint de `apps/web/src/` y `apps/functions`                                  |
| `pnpm run test` / `test:run`| Vitest watch / una pasada (jsdom, specs en `apps/web/tests`)                   |
| `pnpm run test:functions`   | Bundle (`esbuild`) + `node --import tsx --test` de `apps/functions/test`      |
| `pnpm run contract:generate`| Regenera `docs/08-seguridad-y-backend/api/openapi.json` desde los schemas Zod compartidos |
| `pnpm run fmt:check`        | Comprueba formato Oxfmt en todo el repo                                       |
| `pnpm run deploy:hosting`   | `build` + `firebase deploy --only hosting`                                     |
| `pnpm run deploy:functions` | `test:functions` + `firebase deploy --only functions`                         |

**Gotchas que cuestan tiempo:**

- **En un clon limpio corre `pnpm --filter @gya/web run typegen` antes de `typecheck`:** sin los tipos del tema, `field` no figura entre las variantes de Chakra y `tsc` falla.
- **También en un clon limpio, `build` va antes de `typecheck`.** `next-env.d.ts` está en `.gitignore` pero
  figura en el `include` de `tsconfig.json`; sin él `tsc` falla con los tipos de `*.svg`. CI hace
  exactamente `build` → `typecheck` por esto.
- **`apps/functions` es TypeScript + Oxlint/Oxfmt.** Build con `esbuild` a `lib/index.js`
  (`pnpm --filter @gya/functions build`); `main` apunta a `lib/index.js`. `@gya/shared` se importa
  directamente y queda empaquetado en el bundle: no hay `shared:sync` ni copia en `src/shared/`.
- **No correr `test:run` salvo que el usuario lo pida.** La validación habitual es
  `typecheck && lint && build` (ahorra tokens; CI ya corre los tests).
- **E2E:** requiere `pnpm run build` previo; Playwright sirve `apps/web/out` en el puerto **3100**.
  Tres specs (`cotizador-simulacion`, `generate-4sashes-pdf`, `generate-carolina-pdf`) escriben PDFs
  y capturas en `docs/presupuestos_generados/`.
- **Contrato:** `apps/functions/test/openapi.test.js` falla si `docs/08-seguridad-y-backend/api/openapi.json` no coincide con
  los schemas. Si tocas un schema, corre `pnpm run contract:generate` y actualiza
  `packages/shared/src/schemas/`.
- **Schemas de backend en `packages/shared`:** `reclamo-backend-schema.ts` y
  `contacto-backend-schema.ts` son la fuente del contrato para functions; si los cambias, corre
  `pnpm run contract:generate`. Los tests de functions cargan los `.ts` con `tsx` y el bundle de
  producción compila `@gya/shared` desde el mismo paquete.
- **Reglas Firestore:** `node tests/rules/firestore.rules.test.mjs` necesita el emulador en `:8081`.
- **Emuladores:** `firebase emulators:start --only auth,firestore,storage --project gya-app-4c8a9`
  y, en otra terminal, `NEXT_PUBLIC_USE_EMULATORS=true pnpm run dev`.

**Orden antes de commit / deploy:**

```bash
pnpm run typecheck && pnpm run lint && pnpm run build
git commit -m "feat(modulo): descripción clara"
pnpm run deploy:hosting   # solo si el usuario lo pide
```

**Prueba individual** (no correr toda la suite):

```bash
pnpm --filter @gya/web exec vitest run tests/unit/window-rules.test.ts
pnpm --filter @gya/web exec vitest run -t "nombre del caso"
pnpm --filter @gya/web exec playwright test tests/e2e/navegacion.spec.ts
pnpm --filter @gya/functions exec node --import tsx --test test/<archivo>.test.js
```

---

## 2. Arquitectura

```
apps/web/          @gya/web — Next.js 16, export estático
  src/   app > screens > widgets > features > entities > shared
apps/functions/    @gya/functions — Firebase Functions v2, Node.js 22, TypeScript (bundle esbuild)
packages/shared/   @gya/shared — companyData, SITE_URL, schemas del contrato
```

- **`src/app` es solo enrutado:** cada `page.tsx` renderiza una pantalla de `src/screens`. La lógica
  nunca va en `app`.
- **`entities/` existe** (la capa que más se olvida): `budget`, `client`, `order`, `product`, `project`,
  `quote`, `service`, `store`, `supplier`, `system`, `window`. Ahí va el dominio compartido entre features.
  `budget` es el presupuesto formal del admin (`PRES-0001`); `quote` es el cotizador público (`GYA-AAAA-XXXX`).
- **`src/app` incluye rutas de laboratorio** (`/design-system`, `/design-system-2`, `/navbarmobil-1…4`);
  `/design-system` es donde se valida el design system. No borres ese directorio sin pedido.

**Archivos que explican el sistema:**

- `apps/web/src/features/services/components/ServicePageLayout.tsx` — layout maestro de página de servicio.
- `apps/web/src/shared/utils/seo-utils.ts` — Metadata (`buildPageMetadata`) y JSON-LD (`getCompanyJsonLd`,
  `Service`, `BreadcrumbList`, `FAQPage`, `serializeJsonLd`).
- `apps/web/src/app/sitemap.ts` y `robots.ts` — sitemap con image sitemap (escapa entidades XML de
  Firebase Storage) y reglas para Googlebot + bots de IA.
- `apps/web/src/shared/providers/theme/index.ts` — tokens del tema.
- `apps/web/src/entities/quote/` — motor del cotizador (ver §4).

---

## 3. Reglas de negocio (decididas por el dueño)

**Identidad y contacto** — fuente única: `companyData` de `@/shared/config/companyData` (reexporta
`@gya/shared`). Razón social literal: `"GLASS & ALUMINUM COMPANY S.A.C."`. Dirección
**Av. Los Fresnos 1250 - La Molina**; WhatsApp **974 278 303**; correo **acueva@gyacompany.com**.
La Ficha RUC de SUNAT (2022) está desactualizada: no la uses como fuente.

- Nombre completo siempre; sin nombre corto.
- Trato de **usted** al cliente. Fundada en 2021; 4 personas. Emite boleta o factura.
- Zona (decidido por el dueño el 2026-12-19): **solo La Molina** para trabajos pequeños. Excepción: obras
  grandes de construcción, caso por caso. No escriba el monto de referencia en textos públicos; el texto
  público dice simplemente "Solo La Molina". Las obras entregadas en otros distritos siguen visibles en
  Proyectos (son obras reales). Solo existe la landing `/vidrieria/la-molina`; Surco, San Borja, San Isidro
  y Miraflores se retiraron (redirects 301 ya configurados en `firebase.json`; falta desplegar hosting).
- La empresa **no fabrica** perfiles ni vidrio: compra a proveedores y ensambla/instala. El cliente no
  ve proveedores, sus fotos ni sus planos.

**Marca (v2, decidida por el dueño el 2026-12-14)** — `docs/02-marca/MANUAL-DE-MARCA.md`, `apps/web/DESIGN.md`:

- Paleta: marino `#0B1F4B`, coral `#FF5A5F` (único acento, una vez por bloque), azul hielo `#DCEBF5`. Verde solo para WhatsApp. Tipografía: Lora (títulos) e Inter (texto).
- Retirados: el negro `#111111` como color de marca, `#D62828`, `#FF5A5A`, `brand.quoteRed`, `brand.logoCoral`, `brand.red`.
- Los hex viven solo en `apps/web/src/shared/providers/theme/tokens/`; el resto usa tokens y recetas.
- El manual v2 trae datos que contradicen estas reglas ("fabrica", "solo La Molina", fecha de constitución, RUC). Mientras el dueño no lo resuelva, mandan las reglas de esta sección y de "Identidad y contacto"; ver `docs/10-planes/PENDIENTES.md`.
- Manual → componentes de `/design-system` → páginas. Antes de cambiar el diseño de páginas públicas,
  confirma con el dueño.

**Ortografía:** `"antirruido"` (doble r) y `"vidrio y aluminio"` (singular).

**Catálogo del cotizador** (la implementación manda):

- `SystemType` en `entities/window/model` tiene **9 valores**: `ventana_nova`, `ventana_serie20`,
  `mampara_serie25`, `ventana_serie35`, `mampara_serie62`, `ducha_cristal`, `techo_policarbonato`,
  `ventana_acustica`, `ventana_pvc_abatible`.
- `ventana_acustica` y `ventana_pvc_abatible` llevan `pricePending: true` → la UI muestra
  "Precio a definir". No inventes su precio ni su % antirruido.
- Agregar un sistema exige tocar **a la vez** `SystemType` y `QUOTE_PRICING.systems`
  (`entities/quote/config/pricing.ts`); el `satisfies Record<SystemType, …>` rompe el typecheck si falta uno.
- Solo se agrega un sistema si aparece en un catálogo de proveedor y queda **borrador** hasta que el
  dueño lo publique en `/admin/sistemas` (`estado = 'publicado'`). Fuente:
  `docs/07-datos/dashboard-proveedores/sistemas-*.md`.
- Tipos de ventana: `Corrediza`, `Proyectante`, `Batiente`, `Luz Fija`.
- Vidrio: `Crudo`, `Laminado`, `Templado` (sin grosor en el nombre). Colores de vidrio: `Incoloro`,
  `Bronce`, `Gris`. Aluminio: `Negro`, `Mate`, `Blanco`, `Madera`, `Champagne`. Adicionales: `Arenado`,
  `Diseño según cliente`.
- **Si falta un dato (precio, plazo, garantía, medida, serie), deja un marcador visible y pregunta.**
  Prioridad de datos: proveedores > datos locales > suposiciones.

**Acceso al cotizador `/presupuesto` (prototipo, decidido por el dueño el 2026-12-15):** lo usa **solo el administrador** (confirmado el 2026-12-21). El cliente todavía **no** tiene acceso: estamos en prototipo, probando funciones. No lo promociones en la web pública (navegación, CTA, footer, sitemap, SEO) ni lo trates como flujo de captación hasta que el dueño lo abra. No hay rol `vendedor` (solo `admin` y `cliente`).

**Medidas en el presupuesto (decidido por el dueño el 2026-12-15):** lo que ve el cliente (hoja web, PDF, texto de WhatsApp) **no lleva medidas de los vanos**: un cliente que rechaza el precio podría cotizar con otra empresa usando esas medidas. La hoja 1 es solo texto de lo vendido o instalado; los dibujos van en una hoja aparte, sin cotas y con proporción nominal por apertura (`vanoEsquema`, `sinMedidas` en `packages/shared/src/lib/vano-dibujo.ts`). Las medidas se guardan y solo se ven al crear o reabrir el borrador en `/admin/presupuestos/editor`. No las reintroduzcas en ninguna salida para el cliente.

**Plazo de instalación (decidido por el dueño el 2026-12-21):** **12 días hábiles**.

**Garantía (decidido por el dueño el 2026-12-16):** **3 meses** en toda venta de productos o instalación (precisado el 2026-12-21), en la web, en el presupuesto y en los textos. No ofrezca otro plazo, aunque un presupuesto antiguo diga 6 o 12.

**Vigencia y firma del presupuesto (decidido por el dueño el 2026-12-16, ADR 0010):** el presupuesto tiene **24 horas de vigencia** (`validezDias = 1`; no se escribe en cada presupuesto) y la hoja del cliente y el PDF llevan el **nombre de la empresa**, nunca el del dueño ni su cargo. El avance del servicio (visita técnica, instalación, entrega) va en la base de datos, no impreso en la hoja.

**Simulador:** el vigente es `/simulador-ai` (100% local, sin IA ni APIs externas). El visor 3D anterior
se eliminó en `2ca4f3e`; no lo reactives sin pedido explícito. No es cotizador individual de precios.

---

## 4. Convenciones de código

- **Export estático:** `output: 'export'`. Nada de route handlers, server actions, SSR ni
  `force-dynamic`. Rutas dinámicas vía `generateStaticParams` (`/servicios/[serviceSlug]`,
  `/proyectos/[projectId]`, `/vidrieria/[distrito]`, `/blog/[slug]`); lo publicado después del build se
  cubre con `/servicios/ver?slug=` y `/proyectos/ver?id=`. Imágenes por loader propio
  (`shared/utils/imageLoader.ts`).
- **Fronteras FSD las aplica Oxlint** (`apps/web/oxlint.config.ts`, `no-restricted-imports`): una capa
  solo importa hacia abajo; `shared` no importa capas superiores; una feature no importa otra feature;
  una pantalla no importa otra pantalla. **Solo detecta alias** (`@/features/...`): usa siempre el alias
  y nunca rutas relativas que crucen capas, porque el lint no las ve.
- **UI:** primitivas en `@/shared/ui` (no existe `src/components/`). Usa `variant` del tema; nada de
  `colorPalette` ni `bg`/`_hover` a mano; tokens de Chakra v3 (sin hex, `rgba` ni `px` sueltos); targets
  táctiles ≥ 44 px; `dvh` en vez de `100vh`; máximo 2 propiedades en `transition`. Detalle:
  `apps/web/DESIGN.md` §3.
- **Skill `apple-design` (Emil Kowalski, instalada el 2026-12-19 solo en este proyecto):** la marca v2 y
  `apps/web/DESIGN.md` mandan sobre ella. Úsela solo para movimiento, gestos y accesibilidad (movimiento y
  transparencia reducidos); no para materiales de vidrio ni tipografía del sistema. No nombre ni describa
  componentes con estilos de terceros ("Liquid Glass", "Apple"): el nombre dice lo que se ve.
- **Logger:** `@/shared/utils/logger.ts`; nunca `console.log` en producción.
- **Datos:** servicios, proyectos, tienda, pedidos y presupuestos se leen/escriben en Firestore desde el
  cliente (`shared/api`, repositorios en `entities/*/api`). `/admin` está protegido con `AdminRouteGuard`.
- **Cotizador, en tres capas:** motor y precios en `entities/quote` (`lib/windowRules.ts`,
  `lib/quoteCalculator.ts`, `config/pricing.ts`, `ui/QuoteSheet.tsx`); formulario y carrito en
  `features/presupuesto`; flujo en `screens/Presupuesto/PresupuestoWizardScreen.tsx`. El PDF sale de
  `window.print()`, no de una librería. El número se reserva en `contadores/presupuesto-{año}` y se guarda en
  `presupuestos_solicitados/{número}` dentro de una transacción.
- **Next.js 16:** no asumas APIs de tu entrenamiento. Antes de escribir código de framework, lee
  `apps/web/node_modules/next/dist/docs/`. `apps/web/AGENTS.md` lo escribe y reescribe `next dev`; no lo
  borres.

---

## 5. Backend (Firebase Functions) — tocar solo si se pide

- Tres endpoints HTTP: `submitReclamo`, `submitContacto` y `checkStatus`; cada uno pasa por
  `src/guards/withGuards.ts` (método, IP, rate limit) más anti-bot y captcha. Correo con Resend.
- Cinco callables del panel (`src/callable/presupuestos.ts`): `guardarPresupuesto`,
  `cambiarEstadoPresupuesto`, `cambiarEtapaPresupuesto`, `generarPresupuestoPdf` y `setAdminRole`.
  Todas empiezan con `requireAdmin` (`src/guards/requireAdmin.ts`): exigen el custom claim `role: 'admin'`.
  Los totales y el correlativo `PRES-0001` se calculan ahí, nunca en el cliente.
- **Admin = solo custom claim `role: 'admin'`** (reglas, functions y `AuthContext`).
  `users/{uid}.role` es informativo. El primer admin se asigna con `scripts/set-admin-claim.mjs`.
- Las functions **mandan** en el contrato; la web se adapta. Detalle en `docs/08-seguridad-y-backend/api/README.md`.
- **Despliegue:** un archivo `apps/functions/.env` con `RESEND_API_KEY`, `ADMIN_EMAIL` o
  `RECAPTCHA_SECRET_KEY` choca con los secretos de Secret Manager y rompe `firebase deploy`
  ("Secret environment variable overlaps non secret environment variable"). El repo ya usa
  `.env.local` (solo emuladores), así que no crees un `.env` ahí. Desplegar solo cuando se pida:
  primero functions, luego hosting. Ver `apps/functions/README.md` §9.

---

## 6. Organización del repo

- **No saturar la raíz.** En la raíz solo `AGENTS.md`, `README.md` y `CLAUDE.md`.
  Planes y notas van en `docs/` (estructura numerada 01-12 y 99; ver `docs/README.md`; el historial real está en
  `docs/11-changelog/CHANGELOG.md`, lo abierto en `docs/10-planes/PENDIENTES.md`).
- No muevas sin confirmar: `firebase.json`, `firestore.rules`, `storage.rules`, `.firebaserc`,
  `.mcp.json`, `package.json`, `pnpm-workspace.yaml` y configs de Next/TS (las herramientas los leen
  desde la raíz).
- `scripts/*.mjs` son utilidades de mantenimiento (auditorías, migración a Firebase, optimización de
  fotos, sync de proveedores). No las ejecutes contra producción sin pedido.

## 7. Dónde mirar

`docs/03-arquitectura/ARQUITECTURA.md` (capas y módulos) · `apps/web/PRODUCT.md` y `apps/web/DESIGN.md` ·
`docs/02-marca/MANUAL-DE-MARCA.md` · `docs/10-planes/PENDIENTES.md` y `docs/11-changelog/CHANGELOG.md` ·
`.claude/` (skills, subagentes y hooks) · `docs/README.md` (índice) · `docs/08-seguridad-y-backend/api/` (contrato) · `apps/functions/README.md` (operación).
