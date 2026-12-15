---
name: docs-keeper
description: Use al crear, mover o actualizar documentación en docs/. Define la estructura numerada, la plantilla de ADR y cuándo tocar PENDIENTES y CHANGELOG.
---

# Documentación numerada

Índice: `docs/README.md`. Carpetas: 01-producto-y-negocio, 02-marca, 03-arquitectura, 04-adr, 05-design-system, 06-presupuestos, 07-datos, 08-seguridad-y-backend, 09-seo-y-contenido, 10-planes, 11-changelog, 12-auditorias, 99-archivo.

## Reglas
- Solo `README.md`, `AGENTS.md`, `CLAUDE.md` y los README de apps y paquetes viven fuera de `docs/`.
- Un tema, un documento vigente. Si dos hablan de lo mismo, se fusionan; el sobrante va a `99-archivo/` con `git mv`.
- Cada documento nuevo abre con: título, `Estado: vigente | borrador | obsoleto · Fecha · Fuentes`.
- Mover con `git mv` y corregir enlaces en el mismo commit.
- Los JSON crudos de auditorías no se versionan en `12-auditorias/`.

## ADR (formato corto)
`docs/04-adr/NNNN-tema.md`: Título, estado/fecha/fuentes, **Contexto**, **Decisión**, **Consecuencias**. Agrégalo a la tabla de `04-adr/README.md`.

## Cuándo
- Trabajo abierto o pregunta al dueño → `docs/10-planes/PENDIENTES.md` (se borra de ahí al terminar).
- Trabajo terminado → `docs/11-changelog/CHANGELOG.md`.
- Falta un dato del dueño → pregunta en PENDIENTES; no lo inventes.
