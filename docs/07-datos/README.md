# Datos de referencia

Estado: vigente · Fecha: 2026-12-22 · Fuentes: estructura actual de `docs/07-datos/`

Material que alimenta el catálogo, las fichas de servicio y el presupuesto. Lo que se usa en código viene de `companyData` (`@gya/shared`); estos archivos son de respaldo y de trabajo.

| Ruta | Uso |
| --- | --- |
| `catalogo/` | Catálogo propuesto (`CATALOGO.md`), resumen de proveedores (`proveedores.md`), fichas de servicio y rol de vendedor. `CATALOGO.md` sigue como propuesta sin aprobar. |
| `dashboard-proveedores/` | Plan, spec, tareas y sistemas por proveedor (aluminio, templado y acero, otros) del panel de proveedores. |
| `proveedores/` | Bases de conocimiento por proveedor y `matriz-hechos.md`. Solo se usan textos y datos técnicos (AGENTS.md §3). |
| `gemini-data/` | Catálogo y productos extraídos en una fase anterior. Referencia, no fuente de verdad. |
| `data/company.json` | Datos de empresa de referencia. En código se usa `companyData`. |
| `data/presupuestos-reales.json` | 4 presupuestos reales anonimizados. |
| `fotos-referencia/` | Fotos de baja resolución, solo referencia (no se sirven en la web). |

El corpus de presupuestos históricos (`corpus.jsonl`) y su reporte están en [`../06-presupuestos/corpus/`](../06-presupuestos/corpus/).
