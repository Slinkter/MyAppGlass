# ADR 0011: Migración a Oxlint, Oxfmt y TypeScript 7

Estado: vigente · Fecha: 2026-12-16 · Fuentes: rama `chore/migrate-ts7-oxlint-oxfmt`, `apps/web/oxlint.config.ts`, `.oxfmtrc.json`

## Contexto

El monorepo mantenía `packages/eslint-config` (`@gya/eslint-config`), configuraciones de ESLint/Prettier y TypeScript 6. El chequeo de lint y formato era más lento y requería mantener un paquete interno adicional solo para reglas de lint.

## Decisión

1. **Reemplazar ESLint en `apps/web` por Oxlint** (`apps/web/oxlint.config.ts`), manteniendo las reglas de fronteras FSD (`app > screens > widgets > features > entities > shared` y aislamiento entre `features`) mediante `no-restricted-imports`.
2. **Adoptar Oxfmt** (`.oxfmtrc.json`) como formateador único de la raíz, `apps/web` y `packages/shared` (`pnpm run fmt` / `pnpm run fmt:check`), eliminando `packages/eslint-config` y configuraciones de Prettier/ESLint en web.
3. **Actualizar `apps/web` y `packages/shared` a TypeScript 7** (`typescript ^7.0.2`) y Next.js 16.5.
4. **Mantener `apps/functions` en ESLint 8 (CommonJS) de forma temporal**, excluido de Oxfmt y `pnpm run lint`, hasta ejecutar su migración a TypeScript definida en ADR 0012.

## Consecuencias

- El lint de `apps/web/src/` pasa a ejecutarse en ~200 ms sin depender de `@gya/eslint-config`.
- Existen temporalmente dos toolchains de lint en el monorepo (Oxlint en web/shared y ESLint 8 en `apps/functions`).
- Mientras `apps/functions` siga en ESLint 8 (`ecmaVersion: 2020`), los módulos sincronizados de `packages/shared` vía `shared:sync` deben evitar sintaxis no soportada por ese parser (p. ej. separadores numéricos `1_000`).
