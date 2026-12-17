# 🏗️ Arquitectura de Software - GYA Glass & Aluminum

Este documento detalla la estructura técnica, flujos de datos y patrones de diseño utilizados en el proyecto.

## 📐 Principios Fundamentales
- **Feature-Sliced Design (FSD):** Organización estricta por capas (`app > screens > widgets > features > entities > shared`) con fronteras validadas por Oxlint (`apps/web/oxlint.config.ts`).
- **Chakra UI v3 + primitivos en `shared/ui`:** Sistema de diseño basado en tokens nativos de Chakra UI (spacing 4px base, color, typography); los primitivos y wrappers base viven en `apps/web/src/shared/ui/`.
- **Desacoplamiento y fronteras claras:** Servicios/repositorios en `entities/` y `shared/api`, separados de la capa de presentación.

## 🔄 Flujo de Datos (Filtrado e Infinite Scroll)

```text
+---------------------+
|    Service/Project  |  <-- Fuente de Datos (Firestore)
|       Data          |
+----------+----------+
           |
           v
+----------+----------+      +--------------------------+
|   Feature Hooks &   | <--- |  projectsRepository.ts   |
|  Repositories Layer |      |  servicesRepository.ts   |
+----------+----------+      |  publicRest.ts (SSG)     |
           |                 +--------------------------+
           |
           v
+----------+----------+      +--------------------------+
|  useFilterableList  | <--- |  useTransition (Concurrent)|
|    (Custom Hook)    |      |  Intersection Observer   |
+----------+----------+      +--------------------------+
           |
           v
+----------+----------+      +--------------------------+
|   ItemGridLayout    | <--- |  Staggered Animations    |
|   (Orchestrator)    |      |  Responsive Grid        |
+----------+----------+      +--------------------------+
           |
           v
+----------+----------+
|    UI Component     |  <-- Rendering (ProjectCard/ServiceCard)
|   (Final Output)    |
+---------------------+
```

## 🧩 Patrones de Composición (Compound Components)

Utilizamos el patrón de componentes compuestos para elementos complejos como la Galería y los Modales, permitiendo una API declarativa y flexible.

```text
<Gallery.Root>
  <Flex>
    <Gallery.Viewer />      <-- Visor Principal
    <Gallery.Thumbnails />  <-- Tira de Miniaturas
  </Flex>
</Gallery.Root>
```

## ⚙️ Backend (`apps/functions/`)

Las funciones de Firebase v2 (Node.js 22, TypeScript con bundle `esbuild` a `lib/index.js`) exponen **3 endpoints HTTP públicos** y **5 callables del panel `/admin`**:

- **HTTP públicos** (pasan por `guards/withGuards.ts`, anti-bot y captcha):
  - `submitReclamo`: Libro de Reclamaciones.
  - `submitContacto`: formulario de contacto y cotizaciones.
  - `checkStatus`: consulta pública del estado de una solicitud por código de seguimiento.
- **Callables de `/admin`** (`src/callable/presupuestos.ts`, protegidas con `guards/requireAdmin.ts` — custom claim `role: 'admin'`):
  - `guardarPresupuesto`, `cambiarEstadoPresupuesto`, `cambiarEtapaPresupuesto`, `generarPresupuestoPdf` y `setAdminRole`.

El código está organizado en `http/`, `callable/`, `guards/`, `services/`, `repositories/`, `adapters/`, `domain/`, `templates/`, `config/` y `src/assets/`; los schemas Zod y utilidades compartidas viven en `packages/shared` y se importan como `@gya/shared` dentro del bundle (sin `shared:sync`). El lint usa Oxlint y el formato Oxfmt ([ADR 0012](../04-adr/0012-monorepo-pnpm-y-capas-backend.md)). El detalle operativo se encuentra en [apps/functions/README.md](../../apps/functions/README.md).

## 🧭 Monorepo (pnpm workspace)

El repositorio es un workspace pnpm (`pnpm-workspace.yaml`: `apps/*` y `packages/*`). Todos los comandos se ejecutan desde la raíz. El lint web lo aplica **Oxlint** (`apps/web/oxlint.config.ts`) y el formato **Oxfmt** (`.oxfmtrc.json`); ya no existe `packages/eslint-config` ([ADR 0011](../04-adr/0011-oxlint-oxfmt-y-typescript-7.md)).

```text
MyAppGlass/
├── apps/
│   ├── web/          @gya/web        Next.js 16, export estático → apps/web/out/ (Oxlint + TS 7)
│   └── functions/    @gya/functions  Firebase Functions v2 (Node.js 22, TypeScript, Oxlint + bundle esbuild)
├── packages/
│   └── shared/       @gya/shared     companyData, SITE_URL, schemas Zod y utilidades compartidas
├── docs/             Documentación, ADRs, planes y material no-producto
├── scripts/          Mantenimiento (contrato OpenAPI, auditorías, migración)
├── tests/            Pruebas transversales (reglas de Firestore)
├── gcp/              Configuración de observabilidad, presupuesto y BigQuery
├── .oxfmtrc.json     Configuración de Oxfmt (raíz, web, functions y shared)
├── firebase.json     hosting.public = apps/web/out; functions.source = apps/functions
├── firestore.rules   reglas de acceso en Firestore
└── storage.rules     lectura pública; subida y borrado solo administradores
```

## 📁 Estructura de Directorios (`apps/web/src/`)

El proyecto sigue **Feature-Sliced Design (FSD)**: `app > screens > widgets > features > entities > shared`. Oxlint (`apps/web/oxlint.config.ts`) impone que ninguna capa importe hacia arriba ni una feature importe otra feature. Con `output: 'export'`, las rutas se prerenderizan como HTML estático en `apps/web/out/`.

- `apps/web/src/app/`: Rutas de Next.js App Router (wrappers ligeros: `page.tsx`, `layout.tsx`, además de `sitemap.ts` y `robots.ts`).
- `apps/web/src/screens/`: Composición de vistas completas de página (`Admin`, `Auth`, `Blog`, `DesignSystem`, `Home`, `ImagenGenerator`, `Legal`, `Marca`, `NavbarLab`, `Presupuesto`, `Projects`, `Services`, `SimuladorAI`, `Tienda`).
- `apps/web/src/widgets/`: Bloques globales de UI (`AdminLayout`, `AdminNav`, `FloatingActions`, `Footer`, `Navbar`, `StoreSection`).
- `apps/web/src/features/`: Lógica de dominio por flujo: `admin`, `ai-simulator`, `auth`, `blog`, `contacto`, `home`, `local-landings`, `location`, `presupuesto`, `reclamation-book`, `services` y `tienda`.
  - `features/admin/`: CRUD del panel, formularios, despachos y contexto de órdenes.
  - `features/auth/`: `AdminRouteGuard`, `AccountRouteGuard`.
  - `features/tienda/`: Motor de carrito (`cart-engine.ts`), store Zustand (`useCartStore.ts`) y catálogo público (`useShopProducts.ts`).
- `apps/web/src/entities/`: Dominio y modelos/repositorios compartidos entre features: `budget`, `client`, `order`, `product`, `project`, `quote`, `service`, `store`, `supplier`, `system` y `window`.
- `apps/web/src/shared/ui/`: Primitivos y wrappers base de Chakra UI v3 (alert, button, dialog, drawer, tooltip, toaster, etc.), la base atómica del sistema de componentes.
- `apps/web/src/shared/`: Código transversal: `api`, `components`, `config`, `constants`, `data`, `demo`, `hooks`, `lib`, `providers`, `schemas`, `types`, `ui` y `utils`.
- `apps/web/public/images/`: Assets WebP optimizados.
- `packages/shared/src/`: `company-data.ts` (fuente real de `companyData`, reexportada en `apps/web/src/shared/config/company-data.ts`), `schemas/` y `lib/`.

## 🔌 Acceso a datos público y admin

- Firestore es la **única fuente** de servicios y proyectos: los datos locales fueron purgados y no existe fallback local (`features/{services,projects}` y `shared/api/firebase` no contienen catálogos locales).
- Las rutas de listado `/servicios` y `/proyectos` fueron eliminadas (commit `752a5fe`). Quedan las rutas de detalle: `/servicios/[serviceSlug]`, `/proyectos/[projectId]` y las de cliente `/servicios/ver?slug=` y `/proyectos/ver?id=`.
- Los hooks públicos (`useServices`/`useService`, `useProjects`/`useProject`) leen de Firestore en cliente con skeletons.
- El panel `/admin` usa `AdminRouteGuard` y escribe en Firestore/Storage; las reglas permiten escritura solo a administradores.

## 🎨 Sistema de diseño

- Tema central: `apps/web/src/shared/providers/theme/index.ts` (Chakra v3, tokens semánticos y de estado).
- Showcase en la ruta `/design-system` (`apps/web/src/screens/DesignSystem/`), con las variantes de botón `primary`, `outline`, `ghost` y `whatsapp`.
- Reglas y justificación: `apps/web/DESIGN.md`; tokens reales: `apps/web/src/shared/providers/theme/index.ts`.

## ✅ Estado actual

- El build genera el export estático en `apps/web/out/`; el número de rutas depende de los servicios y proyectos publicados en Firestore.
- Stack web: Next.js 16, React 19, TypeScript 7, Chakra UI v3, Oxlint (`apps/web/oxlint.config.ts`) y Oxfmt (`.oxfmtrc.json`); `framer-motion` fue retirado.
- El sistema de diseño está alineado con el manual de marca v2 (marino `#0B1F4B`, coral `#FF5A5F`, azul hielo `#DCEBF5`, Lora/Inter) y se valida en `/design-system`.
- Las reglas de Firestore/Storage del repo y su estado de despliegue se documentan en `docs/10-planes/PENDIENTES.md`.

## 📚 Decisiones de Arquitectura (ADRs)

- [ADR 0011: Migración a Oxlint, Oxfmt y TypeScript 7](../04-adr/0011-oxlint-oxfmt-y-typescript-7.md)
- [ADR 0012: Monorepo pnpm y arquitectura por capas en backend](../04-adr/0012-monorepo-pnpm-y-capas-backend.md)

---
*Documentación generada con ascii-diagram-boxflow.*
