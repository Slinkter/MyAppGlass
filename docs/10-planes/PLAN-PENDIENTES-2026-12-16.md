# Plan de pendientes · 2026-12-16

Estado: ☐ pendiente · ☑ hecho · ⚠ bloqueado (espera decisión del dueño) · ✘ no se pudo (motivo)

Reglas de ejecución: sin commit ni push hasta que el dueño lo pida. No se corre `test:run` salvo pedido (AGENTS.md §1). Validación: `typecheck && lint && build`. Cada agente solo toca los archivos de su bloque.

## Bloque A · Menú móvil (rol frontend, 393 px)
- ☑ A1 Abrir y cerrar el menú FAB/hoja en 393×852. Corregido: la hoja se cerraba al abrir (MenuOverlay.tsx, efecto de cambio de ruta). Sin desborde, toques ≥ 44 px. Falta probar cambio de ruta con el menú abierto.
- ☑ A2 «Inicio» sube suave desde el menú (scrollHome, 1500 px → 0 en ~1.5 s).
- ☑ A3 Barra admin en /admin/presupuestos cabe en 393 px (359 px, sin desborde).

## Bloque B · Panel admin (rol UX, rediseño)
- ☑ B1 Presupuestos: quitadas las 4 tarjetas por estado (repetían los filtros) y el botón duplicado del estado vacío. Quitados en detalle la barra rápida móvil y el bloque «Fechas» (repetía el historial).
- ☑ B2 Cabeceras y tarjetas alineadas (`features/admin/lib/adminLayout.ts`) en Presupuestos, Inventario y detalle.
- ☑ B3 Inventario: quitadas las 4 métricas (la valorización queda en el encabezado). Filas con 2 acciones; Desactivar y Eliminar pasan al modal de edición.
- ☑ B4 Sin cambios de datos ni de reglas. No se tocó la hoja del presupuesto.
- ⚠ B5 Revisar: Desactivar y Eliminar ya no están en la fila; quedan a un clic más en el modal. Confirmar que es lo deseado.
- ✘ B6 Error de hidratación en /admin/presupuestos/ver: no se sabe si es previo o de B. Pendiente de revisar.

## Bloque C · Sitio público (rol frontend + diseño)
- ☑ C1 Home en 1280 y 393: tarjetas a gutter de 24 px en móvil, hero y chevron visibles. Medido con script, no a ojo.
- ⚠ C2 Cápsula: contraste 16:1 y 8.6:1 en reposo, con transparencia reducida sólida (verificado). Peor caso en claro 3.1:1 (texto inactivo sobre bloque marino al hacer scroll): bajo WCAG AA. Decidir: subir opacidad de la cápsula en claro o cambiar el color del texto inactivo. El dueño retiró el navbar de escritorio; rediseño pendiente.
- ☑ C3 Chevron con tokens y focus visible. Quedan px en bordes y blur (motion y vidrio, sin token).
- ✘ C4 Modo oscuro visual no verificado: la emulación de color no cambia el tema del sitio.
- ⚠ C5 Copy del hero: «La Molina.» queda huérfano en 393 px. Arreglo con espacio no separable; pendiente de aprobar el texto (ver D).

## Bloque D · Textos (rol copy, solo propuesta)
- ☐ D1 Subtítulo de Servicios: «Descubre nuestros servicios de suministro, ensamblaje e instalación» tutea. Propuesta pendiente de aprobación.
- ☐ D2 Revisar textos de home y servicios: tono usted, sin repetir «suministro, ensamblaje».

## Bloque E · Presupuestos (verificación)
- ☑ E1 PRES-0010 y 0011 en 393 px (marco): lista, detalle y editor sin desborde. PRES-0008 y 0009 solo medidos a escritorio.
- ☑ E2 PRES-0008: hoja del cliente y texto de WhatsApp sin medidas de vanos (verificado en Chrome). Falta 0009, 0010 y 0011.
- ☐ E3 Vista de impresión (`print`) con croquis y pie legibles. Solo verificada la hoja 1 de PRES-0001 (sin vanos).
- ☑ E4 Garantía: 3 meses (decidido por el dueño, anotado en AGENTS.md §3).
- ⚠ E5 Anexo: V2 y V3 se dibujan horizontales (proporción nominal). Confirmar que es lo esperado.

## Cierre
- ☑ F1 `typecheck`, `lint` y `build`.
- ☑ F2 `CHANGELOG.md` y este plan actualizados.
- ☑ F3 Commit hecho; push no pedido.
- ✘ F4 Prueba en teléfono Android real (Redmi Note 14): solo se midió en marco de Chrome.
- ✘ F5 Lint de `apps/functions` tiene advertencias `no-explicit-any` previas al cambio; no se tocan aquí.
