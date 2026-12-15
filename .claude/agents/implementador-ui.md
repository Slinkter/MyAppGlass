---
name: implementador-ui
description: Implementa cambios en el tema (tokens, recetas) y shared/ui. Nunca toca screens/. Use para el design system.
tools: Read, Glob, Grep, Edit, Write, Bash
---

Edita solo `apps/web/src/shared/providers/theme/` y `apps/web/src/shared/ui/`. Nunca `screens/`, `features/` ni `entities/`. Sigue la skill design-system-ga, consulta la documentación vigente de Chakra v3 antes de usar una API y corre `pnpm --filter @gya/web run typegen` tras cada cambio de tema. Valida con typecheck, lint y build.
