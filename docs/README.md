# Documentación — MyAppGlass

Estado: vigente · Fecha: 2026-12-22 · Fuentes: reorganización de `docs/` del 2026-12-22 (planes cerrados movidos a `99-archivo/planes-cerrados/`).

**Glass & Aluminum Company S.A.C.** · Next.js 16 (export estático, FSD) + Firebase Functions v2 + Firestore. Las reglas para agentes están en [`AGENTS.md`](../AGENTS.md) y [`CLAUDE.md`](../CLAUDE.md); las skills, subagentes y hooks de Claude Code, en [`.claude/`](../.claude/).

**Reglas de esta carpeta**
- Una sola fuente de verdad por tema. Los documentos nuevos van aquí, dentro de la carpeta numerada que les toca.
- Lo abierto va en [`10-planes/PENDIENTES.md`](./10-planes/PENDIENTES.md); lo terminado, en [`11-changelog/CHANGELOG.md`](./11-changelog/CHANGELOG.md).
- Cada documento nuevo abre con título, estado (vigente, borrador, obsoleto), fecha y fuentes.
- Fuera de `docs/` solo viven `README.md`, `AGENTS.md`, `CLAUDE.md` y los README de cada app o paquete.

## Índice

| Carpeta | Contenido | Documentos clave |
|---|---|---|
| `01-producto-y-negocio/` | Reglas de contenido y alcance | [reglas-de-contenido](./01-producto-y-negocio/reglas-de-contenido.md) · [PRODUCT.md](../apps/web/PRODUCT.md) |
| `02-marca/` | Manual de marca | [MANUAL-DE-MARCA](./02-marca/MANUAL-DE-MARCA.md) (v2, borrador: ver conflictos en `10-planes/PENDIENTES.md`) |
| `03-arquitectura/` | Capas FSD, entidades, guía de desarrollo | [ARQUITECTURA](./03-arquitectura/ARQUITECTURA.md) · [ENTIDADES](./03-arquitectura/ENTIDADES.md) · [GUIA-DESARROLLO](./03-arquitectura/GUIA-DESARROLLO.md) · [HANDOFF-IA](./03-arquitectura/HANDOFF-IA.md) |
| `04-adr/` | Decisiones de arquitectura y diseño | [índice](./04-adr/README.md) |
| `05-design-system/` | Tokens, recetas y guía de uso | [DESIGN.md](../apps/web/DESIGN.md) · [guía](./05-design-system/GUIA-DE-USO.md) · [auditoría inicial](./05-design-system/auditoria-inicial.md) |
| `06-presupuestos/` | Cotizador público, presupuesto formal, corpus | [specs vigentes](./06-presupuestos/especificaciones/) · [plan CRM](./06-presupuestos/plan-crm-presupuestos.md) · [demo](./06-presupuestos/demo.md) · [corpus](./06-presupuestos/corpus/) · [historial del cotizador](./06-presupuestos/cotizador-presupuesto/) |
| `07-datos/` | Catálogo, proveedores, datos de referencia | [README](./07-datos/README.md) · [CATALOGO](./07-datos/catalogo/CATALOGO.md) · [dashboard de proveedores](./07-datos/dashboard-proveedores/plan.md) |
| `08-seguridad-y-backend/` | Functions, seguridad, contrato OpenAPI | [BACKEND](./08-seguridad-y-backend/BACKEND-IMPLEMENTACION.md) · [SEGURIDAD](./08-seguridad-y-backend/SEGURIDAD-BACKEND.md) · [api](./08-seguridad-y-backend/api/README.md) |
| `09-seo-y-contenido/` | SEO local, jerarquía, servicios, blog | [SEO-JERARQUIA](./09-seo-y-contenido/SEO-JERARQUIA.md) · [SEO-TECNICO](./09-seo-y-contenido/SEO-TECNICO-Y-METRICAS.md) · [MANUAL-SEO-LOCAL](./09-seo-y-contenido/MANUAL-SEO-LOCAL.md) |
| `10-planes/` | Trabajo abierto: pendientes, preguntas al dueño y planes en curso | [PENDIENTES](./10-planes/PENDIENTES.md) · [PREGUNTAS](./10-planes/PREGUNTAS-PENDIENTES.md) |
| `11-changelog/` | Historial | [CHANGELOG](./11-changelog/CHANGELOG.md) |
| `12-auditorias/` | Informes de auditoría fechados | [carpeta](./12-auditorias/) · [inventario de componentes](./12-auditorias/INVENTARIO-COMPONENTES.md) |
| `99-archivo/` | Sin uso activo: planes cerrados (`planes-cerrados/`), marca v1, material del diplomado, prompts, JSON crudos, trabajo de Gemini y OpenCode | [carpeta](./99-archivo/) |

## Recuperar un documento borrado

Nada se pierde: todo sigue en git (`git log --diff-filter=D -- docs/<ruta>`). Las rutas de antes de la reforma (`docs/marca/`, `docs/gya/`, `docs/claude/`, `docs/api/`, `docs/auditorias/`, `docs/proveedores/`, `docs/contenido/`, `docs/gemini/`) se movieron con `git mv`; `git log --follow` conserva su historial.
