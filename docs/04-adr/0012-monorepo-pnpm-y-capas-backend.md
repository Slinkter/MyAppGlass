# ADR 0012: Monorepo pnpm y arquitectura por capas en backend

Estado: vigente (implementación por fases) · Fecha: 2026-12-16 · Fuentes: auditoría de arquitectura (Software, Backend y Fullstack), ADR 0002, ADR 0003, ADR 0004

## Contexto

Con el crecimiento del panel `/admin` (presupuestos, clientes, inventario, pedidos) y el backend en `apps/functions/` (3 endpoints HTTP y 5 callables), surgió la pregunta de si mantener el monorepo `pnpm` actual o migrar a otra arquitectura, y si estructurar el backend como `router / service / repository`. La auditoría detectó además fugas de lógica y acceso directo a Firestore en handlers (`checkStatus.js`, `generarPresupuestoPdf`), ausencia de capa `repositories/`, parches a `require.cache` en tests, y escrituras críticas desde cliente (`orderService.ts`, `productService.ts`, `presupuestos_solicitados`).

## Decisión

1. **Mantener el monorepo `pnpm` y el export estático** (`@gya/web`, `@gya/functions`, `@gya/shared`). No migrar a polyrepo, Turborepo/Nx ni Next.js SSR mientras el equipo sea pequeño (4 personas) y el tráfico sea local.
2. **Adoptar arquitectura por capas `handler → service → repository / adapter` en `apps/functions/`**, sin introducir un router monolítico (Express/Hono):
   - En Firebase Functions v2 cada función exportada ya es un servicio Cloud Run independiente con su propia memoria, timeout y mínimo privilegio de secretos. Un router HTTP solo se evaluará si el backend supera ~10–15 endpoints REST públicos.
   - `handlers/` (`http/` y `callable/`): solo parseo de transporte, guards (`withGuards` / `requireRole`) y mapeo de errores.
   - `services/`: casos de uso puros con inyección de dependencias funcional (factories) que lanzan `DomainError` (sin importar `HttpsError` ni leer `process.env`).
   - `repositories/` y `adapters/`: encapsulan todo acceso a Firestore (con helper `runInTransaction`) y servicios externos (Resend, reCAPTCHA, Firebase Storage).
3. **Convergencia gradual del backend y frontera cliente/servidor por fases:**
   - **P0:** cerrar `costPrice` en `productos` públicos, restringir `presupuestos_solicitados` mientras `/presupuesto` siga en prototipo, eliminar fallos silenciosos en `orderService.ts` y `productService.ts`, y cubrir `fmt:check` + lint de functions en CI.
   - **Fase 0:** extraer `statusService` y `presupuestoPdfService` de los handlers e introducir `DomainError` + mappers de error.
   - **Fase 1:** crear `src/repositories/` + DI por factories y retirar los parches de `require.cache` en tests.
   - **Fase 2:** migrar `apps/functions` a TypeScript con bundle de `@gya/shared` para eliminar `shared:sync` y ESLint 8, y consolidar todos los schemas Zod en `packages/shared`.
   - **Fase 3:** mover despacho de pedidos/descuento de stock a Cloud Functions y preparar RBAC para el rol `vendedor` (`requireRole`).

## Consecuencias

- Se conserva el bajo costo operativo de Firebase Hosting + Cloud Functions v2 sin sobreingeniería (sin IoC containers ni Clean Architecture ceremonial).
- Cada fase se ejecuta de forma incremental con commits preventivos sin romper producción ni contratos existentes (`openapi.json`, `test:functions`).
- Retirar `shared:sync` en Fase 2 unificará TypeScript, Oxlint y Oxfmt en todo el monorepo.

## Estado de implementación (2026-12-16)

Fase 2 completada: `apps/functions` usa TypeScript 7 con `tsconfig.json`, se empaqueta con `esbuild` en `lib/index.js` (`main` y `predeploy` en `firebase.json`), importa `@gya/shared` directamente sin `shared:sync` ni copia local, y pasa a Oxlint/Oxfmt. Los schemas de backend (`reclamo-backend-schema.ts`, `contacto-backend-schema.ts`) viven en `packages/shared/src/schemas/`; las pruebas siguen con `node:test` vía `tsx`.
