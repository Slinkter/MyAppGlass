---
name: design-system-ga
description: Use cuando se toquen tokens, recetas, componentes de shared/ui o la pantalla /design-system de myappglass. Cubre la paleta marino/coral/hielo, recetas de Chakra v3, medidas MD3 y la regla del coral.
---

# Design system G&A (Chakra UI v3 + MD3)

Fuentes (léelas, no las copies aquí): `docs/02-marca/MANUAL-DE-MARCA.md`, `apps/web/DESIGN.md`, `docs/04-adr/0001-chakra-ui-v3.md`, `0005-paleta-marino-coral.md`, `0006-md3.md`.

## Dónde vive cada cosa
- Tema: `apps/web/src/shared/providers/theme/` → `tokens/` (colors, fonts, sizes), `semanticTokens.ts`, `recipes/*.recipe.ts`.
- Primitivas: `@/shared/ui` (no existe `src/components/`).
- Validación visual: `/design-system`.

## Reglas
- Paleta: marino `#0B1F4B`, coral `#FF5A5F`, azul hielo `#DCEBF5`. Verde solo para WhatsApp. Lora (títulos) e Inter (texto).
- **Coral:** único acento, una vez por bloque y solo en texto grande o elementos no textuales (el contraste con blanco no cumple AA en texto pequeño).
- **Hex solo en `theme/tokens/`.** En componentes: tokens semánticos y `variant` del tema; nada de `colorPalette`, `bg`/`_hover` a mano, `rgba` ni `px` sueltos.
- MD3 en medidas, espacios y alineación: targets táctiles >= 44 px, `dvh` en vez de `100vh`, máximo 2 propiedades en `transition`. Sin degradados ni emojis.
- Los nombres antiguos de tokens quedan como alias hasta migrar; no los reutilices en código nuevo.

## Agregar una variante
1. Usa `defineRecipe` (simple) o `defineSlotRecipe` (varias partes) en `recipes/<nombre>.recipe.ts` y regístrala en `recipes/index.ts`.
2. Apóyate en tokens semánticos (claro y oscuro).
3. `pnpm --filter @gya/web run typegen` (sin esto `tsc` no ve la variante).
4. Muéstrala en `/design-system` con hover, foco, deshabilitado y error.
5. Antes de usar una API de Chakra, verifica la versión vigente (MCP `chakra-ui` o Context7); nada de sintaxis v2.
