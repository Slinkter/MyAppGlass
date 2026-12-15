# Guía de uso del design system

Estado: vigente · Fecha: 2026-12-15 · Fuentes: `apps/web/src/shared/providers/theme/`, ADR 0001, 0005 y 0006.

## Dónde está cada cosa
- Tokens crudos (único lugar con hex): `theme/tokens/colors.ts`, `fonts.ts`, `sizes.ts`.
- Tokens semánticos (claro y oscuro): `theme/semanticTokens.ts`.
- Recetas: `theme/recipes/*.recipe.ts` (`button`, `badge`, `card`, `alert`, `dialog`, `field`, `table`, `tabs`, `timeline`, `totals`).
- Componentes: `@/shared/ui`. Catálogo vivo: `/design-system`. Manual en la app: `/marca`.

## Reglas rápidas
- Color: marino para escribir, azul hielo para fondos, coral como único acento (una vez por bloque).
- Botón coral: `variant="coral"`, texto marino. Nunca blanco sobre coral (3,05:1).
- Insignias de estado: `stateDraft`, `stateActive`, `stateWon`, `stateAttention`, `stateLost`. El texto siempre acompaña al color.
- Línea de tiempo y totales: `shared/ui/timeline.tsx` y `shared/ui/totals.tsx` (recetas `timeline` y `totals`).
- Nada de hex, `rgba` ni `px` sueltos en componentes; targets >= 44 px; `dvh`; máximo 2 propiedades en `transition`.

## Agregar una variante
1. Escribirla en la receta correspondiente con tokens semánticos.
2. `pnpm --filter @gya/web run typegen`.
3. Sumarla al tipo de `shared/ui` si lo tiene (p. ej. `BadgeVariant`).
4. Mostrarla en `/design-system` (pestaña "Marca v2") con hover, foco, deshabilitado y error.
5. `pnpm run typecheck && pnpm run lint && pnpm run build`.

## Estado de lotes
| Lote | Estado |
|---|---|
| Manual v2 en `docs/02-marca/` | hecho, con conflictos por conciliar |
| Tokens y alias | hecho |
| Recetas (coral, estados, timeline, totals) | hecho |
| `/design-system` unificado y `/marca` | hecho |
| `shared/ui` restante, widgets, features, screens | en lotes (Fase 5) |
