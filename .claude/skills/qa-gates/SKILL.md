---
name: qa-gates
description: Use para validar cambios antes de commit: typecheck, lint, build, typegen, contraste y foco. Define el orden y qué hacer si algo falla.
---

# Puertas de calidad

Siempre desde la raíz, con `pnpm`:
1. Si tocaste el tema: `pnpm --filter @gya/web run typegen`.
2. `pnpm run typecheck && pnpm run lint && pnpm run build`.
3. En un clon limpio: typegen y build antes de typecheck.

- **No correr Vitest ni Playwright** salvo que Luis lo pida.
- Si un gate falla dos veces seguidas: detente y reporta; no sigas de largo.
- Contraste: texto normal >= 4.5:1, texto grande >= 3:1 (coral solo en texto grande). Foco visible con teclado; targets >= 44 px.
- Nombres: `node scripts/check-naming.mjs` debe decir "sin coincidencias". Falla con estilos de terceros ("Liquid Glass", `GlassEffect`), citas a guías externas (`archivo.md ›`) y el nombre corto "GYA Company". Un componente se nombra por lo que se ve, y todo comentario que afirme un efecto visual se comprueba con una captura.
- Hex fuera de `theme/tokens/`: `grep -rnE "#[0-9a-fA-F]{6}" apps/web/src --include=*.tsx` y justificar cada resultado.
- Informe de 10 líneas: hecho, falló, pendiente, decisiones para Luis.
- Nunca push, merge ni deploy.
