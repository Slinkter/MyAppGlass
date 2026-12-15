---
name: presupuestos-ga
description: Use cuando trabajes con el cotizador público (entities/quote), el presupuesto formal del admin (entities/budget), sus estados, IGV, partidas o la demo. No inventes estados ni precios.
---

# Presupuestos G&A

Hay **dos** presupuestos distintos:
- `entities/quote`: cotizador público, número `GYA-AAAA-XXXX`, se guarda en `presupuestos_solicitados`. Motor en `lib/windowRules.ts`, `lib/quoteCalculator.ts`, precios en `config/pricing.ts`.
- `entities/budget`: presupuesto formal del admin, `PRES-0001`, colección `presupuestos`. La web solo lee; escriben las functions (`guardarPresupuesto`, `cambiarEstadoPresupuesto`, `generarPresupuestoPdf`), que calculan totales y correlativo. Nunca en el cliente.

## Reglas
- Un sistema nuevo exige tocar a la vez `SystemType` (`entities/window/model`) y `QUOTE_PRICING.systems`.
- Sistema sin precio confirmado: `pricePending: true` y "Precio a definir". No inventes precio ni % antirruido.
- Los 17 estados y sus transiciones vienen de los contratos de Gemini (`tipos.ts`, `openapi.yaml`). Si no están en el repo, **no los inventes**: deja el marcador y pregunta (ver `docs/04-adr/0007-estados-de-presupuesto.md`).
- Cada cambio de estado guarda fecha y motivo. Los cotizados por mes y estado se llaman "cotizados", nunca "ventas".
- Precios incluyen IGV. Datos de la empresa solo de `companyData`. Sin nombres, teléfonos ni DNI reales en código, fixtures ni docs.
- El PDF sale de `window.print()` sobre la hoja membretada, no de una librería.
- Demo: `NEXT_PUBLIC_DEMO=true` (ver `docs/06-presupuestos/demo.md`); nunca en producción.

Documentación: `docs/06-presupuestos/`.
