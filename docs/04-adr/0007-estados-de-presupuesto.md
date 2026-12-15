# ADR 0007: Estados del presupuesto formal

Estado: borrador (pendiente de fuente) · Fecha: 2026-12-15 · Fuentes: Plan maestro de la reforma; contratos de Gemini aún no disponibles en este equipo

## Contexto

El presupuesto formal (`entities/budget`, `PRES-0001`) hoy maneja un conjunto reducido de estados. Los contratos de Gemini definen 17 estados con transiciones.

## Decisión

Los 17 estados y sus transiciones saldrán de `tipos.ts` y `openapi.yaml` de los contratos de Gemini. Cada cambio de estado guarda fecha y motivo.

## Consecuencias

No se implementa hasta recibir los contratos (el dueño los dejó para después). No se inventan estados.
