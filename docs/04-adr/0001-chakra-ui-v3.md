# ADR 0001: Chakra UI v3 como librería de componentes

Estado: vigente · Fecha: 2026-12-15 · Fuentes: AGENTS.md §4, apps/web/DESIGN.md

## Contexto

El sitio necesita un sistema de diseño con tokens y variantes, mobile-first, que se valide en un solo lugar.

## Decisión

Se usa Chakra UI v3. El tema vive en `apps/web/src/shared/providers/theme/` (`tokens/`, `recipes/`, `semanticTokens.ts`). Todo se construye con tokens y recetas; no hay hex sueltos ni CSS aparte.

## Consecuencias

Cada cambio de tema exige `pnpm --filter @gya/web run typegen`. No se usa sintaxis de Chakra v2. Los hex solo existen en `theme/tokens/`.
