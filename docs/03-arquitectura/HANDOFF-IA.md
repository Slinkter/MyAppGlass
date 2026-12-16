# Handoff para agentes de IA

> Estado vigente del proyecto. No es un historial: los cambios cerrados están en `11-changelog/CHANGELOG.md` y el trabajo abierto en `PENDIENTES.md`.

## 1. Orden de lectura

1. `AGENTS.md`: comandos, arquitectura, reglas de negocio y código congelado.
2. `docs/02-marca/MANUAL-DE-MARCA.md` y `docs/04-adr/0005-paleta-marino-coral.md`: marca v2 (marino, coral y azul hielo; ver conflictos con `AGENTS.md` en `PENDIENTES.md`).
3. `apps/web/PRODUCT.md` y `apps/web/DESIGN.md`: producto y sistema de diseño.
4. `docs/07-datos/catalogo/`: catálogo, proveedores y fichas de servicio.
5. `docs/10-planes/PENDIENTES.md`: única lista de trabajo abierto.

## 2. Dónde está cada cosa

| Tema | Fuente |
|---|---|
| Reglas de negocio y comandos | `AGENTS.md` |
| Arquitectura y acceso a datos | `docs/03-arquitectura/ARQUITECTURA.md` |
| Historial | `docs/11-changelog/CHANGELOG.md` |
| Marca: estrategia, voz e identidad | `docs/02-marca/MANUAL-DE-MARCA.md` |
| Identidad visual y aplicaciones | `docs/99-archivo/marca-v1/BRAND-KIT.html` + manual §7 |
| Plantillas y componentes web | `docs/99-archivo/marca-v1/UI-KIT.html` |
| Sistema de diseño digital | `apps/web/DESIGN.md` + `/design-system` |
| Entregables y estado del paquete de marca | `docs/99-archivo/marca-v1/ENTREGABLES-MARCA.md` |
| Contrato frontend ↔ backend | `docs/08-seguridad-y-backend/api/openapi.json` + `docs/08-seguridad-y-backend/api/README.md` |
| SEO técnico | `docs/09-seo-y-contenido/SEO-TECNICO-Y-METRICAS.md` |
| Jerarquía de rutas y títulos | `docs/09-seo-y-contenido/SEO-JERARQUIA.md` |
| Configuración externa de Google | `docs/09-seo-y-contenido/MANUAL-SEO-LOCAL.md` |

## 3. Estado actual

- **Marca:** marca v2 vigente (ADR 0005: marino `#0B1F4B`, coral `#FF5A5F`, azul hielo `#DCEBF5`, Lora + Inter) alineada en `apps/web/DESIGN.md`, `/marca` y `/design-system`. Las **páginas públicas siguen congeladas** hasta que el dueño apruebe cada lote.
- **Diseño:** `/design-system` es el showcase de validación; los tokens reales viven en `apps/web/src/shared/providers/theme/` (`tokens/`, `recipes/`, `semanticTokens.ts`).
- **Presupuestos A4:** editor directo sobre hoja A4 con 4 campos opcionales de cliente, planos 2D arquitectónicos CAD (`packages/shared/src/lib/vano-dibujo.ts`) y lámina de 6 planos/página sin cotas para el cliente (ADR 0009). Modo demo disponible con `NEXT_PUBLIC_DEMO=true` (ADR 0008).
- **Backend:** Firebase Functions v2 (Node.js 22, `us-central1`) con 3 endpoints HTTP (`submitReclamo`, `submitContacto`, `checkStatus`) y 4 callables admin (`guardarPresupuesto`, `cambiarEstadoPresupuesto`, `generarPresupuestoPdf`, `setAdminRole`). Tocar o desplegar solo si el usuario lo pide.
- **Datos de empresa:** dirección Av. Los Fresnos 1250 - La Molina; WhatsApp 974 278 303; correo acueva@gyacompany.com; RUC 20606432870. La ficha RUC de SUNAT (2022) está desactualizada y no se usa.
- **Build:** export estático en `apps/web/out/`. El número de rutas depende de los servicios y proyectos publicados en Firestore.
- **Deploy:** manual con `pnpm run deploy:hosting`; el despliegue automático sigue desactivado.

## 4. Trampas conocidas

- **No ejecutar `pnpm run build` ni `deploy:hosting` con `pnpm run dev` activo.** Comparten `apps/web/.next` y provocan errores de hidratación de Chakra. Solución: detener dev, borrar `apps/web/.next` y reiniciar.
- **Despliegue de functions:** `apps/functions/.env` repite los secretos de Secret Manager y hace fallar `firebase deploy`. Apartarlo durante el despliegue y restaurarlo después. Detalle en `apps/functions/README.md` §9.
- **Contrato de API:** si cambia un schema Zod, ejecutar `pnpm run contract:generate`, actualizar `packages/shared/src/schemas/reclamation-schema.ts` y pasar los tests de contrato.
- **Reglas de Firestore:** los cambios del repo no están desplegados. `presupuestos_solicitados` y `contadores` existen solo en el repositorio hasta que se desplieguen.
- **Rutas eliminadas:** `/servicios` y `/proyectos` ya no existen. Quedan sus detalles y los shells CSR `/servicios/ver` y `/proyectos/ver` (con `noindex`).
- **Simulador:** el único vigente es `/simulador-ai`; el visor 3D anterior fue eliminado y no se reactiva sin pedido explícito.
- **`scripts/generate-openapi.cjs` no se elimina:** lo requiere `pnpm run contract:generate`.
