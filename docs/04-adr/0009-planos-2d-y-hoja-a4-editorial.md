# ADR 0009: Hoja A4 editorial y planos 2D arquitectónicos para presupuestos

Estado: vigente · Fecha: 2026-12-15 · Fuentes: decisión del dueño (2026-12-15), `apps/web/DESIGN.md`, `docs/06-presupuestos/corpus/GUIA-REDACCION.md`, `docs/12-auditorias/2026-12-15-presupuesto-a4-ux-ui.md`

## Contexto

La primera versión de la hoja A4 del presupuesto formal y sus esquemas 2D tenía aspecto plano/robótico (rellenos celestes y marcos negros gruesos sin simbología técnica) y fallos de generación en PDF: desborde en la hoja de esquemas con 7–8 vanos, cabecera de tabla repetida sobre totales/firmas, página en blanco extra al imprimir y campos de cliente innecesarios. El dueño definió que para el presupuesto bastan **planos 2D tipo arquitectura** con flechas, líneas de apertura y `F` en hojas fijas (si un cliente pide fotos de modelos, se envía un catálogo aparte), y que el formulario del cliente solo necesita 4 campos opcionales.

## Decisión

1. **Planos 2D arquitectónicos CAD (`packages/shared/src/lib/vano-dibujo.ts`):**
   - Tinta técnica marino (`#0B1F4B`), doble línea de marco/hoja sobre cristal blanco limpio y símbolo CAD de cristal en esquina.
   - Letra **`F`** centrada en todo paño fijo; flechas horizontales (`←` / `→`) en hojas corredizas indicando sentido de deslizamiento; líneas discontinuas de abatimiento/proyección en proyectante, batiente y puerta de ducha.
   - Cotas arquitectónicas a 45° con unidad (`m`) **solo dentro del editor** (`conMedidas = true`). La hoja del cliente, el PDF y WhatsApp nunca muestran medidas ni cotas (`vanoEsquema` + `sinMedidas` + `conMedidas = false`).
   - Compatibilidad estricta con las 3 primitivas (`rect`, `line`, `text`) para compartir la generación entre SVG (web) y `pdfkit` (functions vía `pnpm run shared:sync`).
2. **Hoja A4 editorial alineada a `DESIGN.md` ("El Plano de Obra"):**
   - Franja superior 100 % marino (cumpliendo *The One Coral Rule*: coral `#FF5A5F` solo en el logo); rótulos pequeños en `brand.coralText` (`#BA2A31`, 6.06:1 WCAG AA, *The Large-Text Coral Rule*); cifras con `tabular-nums` (*The Tabular Money Rule*).
   - Cabecera de tabla y bloque `TOTAL` en marino sólido con texto blanco/hielo; condiciones vacías omitidas; `newPage(first, withTableHeader)` evita cabeceras fantasma; `.budget-sheet-page:not(:last-child)` elimina la página en blanco final en PDF.
   - Lámina de planos paginada a **6 planos por página (`2 × 3`)**, leyenda arquitectónica y cajetín inferior con título sanitizado (`sinMedidas`).
3. **Datos del cliente en el editor (`EditableBudgetSheet.tsx`):**
   - Solo 4 campos visibles en la hoja (todos opcionales, pueden ir en blanco): **Nombre o razón social**, **DNI o RUC**, **Teléfono** y **Dirección de obra**.
   - Todos los campos cumplen target táctil ≥ 44 px (`minH="11"`) y las descripciones crecen automáticamente sin recortar texto.

## Consecuencias

- Todo cambio en `packages/shared/src/lib/vano-dibujo.ts` requiere ejecutar `pnpm run shared:sync` para mantener sincronizado `apps/functions/src/shared/vano-dibujo.js` y pasar `sharedSync.test.js`.
- Los presupuestos de hasta 4–5 ítems con hasta 6 vanos salen en 2 páginas exactas (1 hoja económica + 1 lámina de planos 2D), sin solapamientos ni páginas en blanco.
- Si un cliente solicita fotos o renders del producto, se envían aparte en un catálogo visual y no dentro de la hoja del presupuesto.
