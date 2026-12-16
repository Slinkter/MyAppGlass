# Diseño vigente de la hoja del presupuesto (Figma + ajustes del dueño)

Punto de partida: Figma `yuDaFAdDpP5PnI8YZm1OwI`, hoja 1 (nodo `21:2`) y hoja 2 (nodo `21:142`). **El dueño ajustó después la hoja en el código y esos ajustes mandan sobre el Figma** (sección siguiente). Reemplaza el diseño SVG de la ADR 0009; el editor sigue siendo la hoja A4 editable (`/admin/presupuestos/editor`).

## Ajustes del dueño sobre el Figma (2026-12-15)

- **Cliente sin caja**, en dos filas: CLIENTE y DNI / RUC arriba; DIRECCIÓN y TELÉFONO abajo. Ya no se muestra el comprobante.
- **Etapas con ícono**, numeradas y unidas por una línea: Visita técnica (hecha) · Presupuesto (actual) · Fecha de instalación · Producto instalado. Título "Etapas de su servicio". Definidas en `ETAPAS_SERVICIO` (`hoja-presupuesto.ts`).
- **Detalle** con la etiqueta SUMINISTRO + INSTALACIÓN.
- **Tabla:** REFERENCIA (plano 2D con proporción nominal, sin cotas) · DESCRIPCIÓN (número, título en Lora, detalle) · CANT. · IMPORTE. En el editor, la primera columna muestra el plano **con** cotas.
- **Total:** una sola barra "TOTAL A PAGAR · Incluye IGV". Ya no hay franja ANTICIPO · FINIQUITO; el pago por QR no lleva monto.
- **Términos:** ocho cláusulas, sin caja (bajo un filete). En el editor, la vigencia, la garantía, el plazo y la forma de pago se escriben dentro de su cláusula.
- **Trato de usted** en los textos de la hoja.
- El PDF del servidor (`presupuestoPdf.js`) sigue el mismo diseño, con los íconos de etapa dibujados como trazos.

## Dónde vive

| Pieza | Archivo |
| --- | --- |
| Bloques de la hoja 1 y del anexo (Chakra v3) | `apps/web/src/entities/budget/ui/sheet/SheetParts.tsx` |
| Hoja 1 de solo lectura + anexo | `apps/web/src/entities/budget/ui/sheet/BudgetSheetPage1.tsx`, `ui/BudgetSheet.tsx` |
| Modelo (ítems en dos niveles, anticipo, tarjetas de croquis) | `apps/web/src/entities/budget/lib/sheetModel.ts` |
| Editor | `apps/web/src/features/admin/components/budgets/EditableBudgetSheet.tsx` |
| Reglas compartidas web y PDF (términos, anticipo, condiciones, cuentas) | `packages/shared/src/lib/hoja-presupuesto.ts` |
| Croquis (trazo ink, sin cotas) | `croquisPrimitivas` en `packages/shared/src/lib/vano-dibujo.ts` |
| Datos de empresa y pago de la hoja | `apps/web/src/shared/config/company.ts` |
| Tokens de color | `sheet.*` en `theme/semanticTokens.ts`; `brand.yape` en `theme/tokens/colors.ts` |
| PDF del servidor (pdfkit) | `apps/functions/src/templates/presupuestoPdf.js` (copia de lo compartido con `pnpm run shared:sync`) |
| Activos | `apps/web/public/pago/` (QR, Yape, Plin, BBVA), `public/brand/logo-empresa.svg`; QR copiado a `apps/functions/src/assets/` |

## Mapeo de colores y tipografía

Figma → marca v2: `navy`→marino, `red`→coral (solo el título de 28 px), `soft`→gris de marca, `line`→línea de marca, `tint`→hielo 100, `ink`→marino. Source Serif 4 → Lora; Inter igual. Para copiar los hex exactos de Figma solo se cambian las referencias de `sheet.*` en `semanticTokens.ts`.

## Decisiones

1. **La hoja del cliente no lleva medidas ni precio unitario** (regla del dueño, 2026-12-15). El Figma muestra "Medidas" y "P. UNIT.": se omiten; queda IMPORTE. Los croquis siguen sin cotas.
2. **El precio de línea incluye IGV.** El total es la suma de los importes; el IGV se desglosa aparte (subtotal = total ÷ 1,18) y solo se ve como nota interna en el editor. Cambia `calcularTotales` (`packages/shared`), que usan la function y el demo. Los presupuestos ya guardados conservan sus totales.
3. **Campos editables:** Vigencia (15 días por defecto), Garantía, Plazo y Forma de pago; además Comprobante y % de anticipo siguen guardándose aunque la hoja ya no los muestre. Viajan dentro de `notas` (`[CONDICIONES]`), sin tocar el contrato de las functions.
4. **Anticipo = total × %; finiquito = total − anticipo**, en céntimos (`calcularAnticipo`); hoy no se imprime.
5. **Términos:** ocho cláusulas fijas en `buildTerms`; solo cambian la vigencia (cláusula 1) y la garantía (cláusula 2; vacía → `[por definir]`). Plazo y forma de pago, si se escriben, se agregan al final.
6. **Anexo de croquis:** 3 columnas, 9 tarjetas por hoja; si hay más, sigue otra hoja sin perder vanos (antes se perdían el 7 y el 8). Código = letra por tipo (V ventana, M mampara o ducha, P puerta) + número de línea. Baranda, parapeto, muro cortina, celosía y techo no generan tarjeta; la línea sí se cobra.
7. **Impresión:** los puntos de quiebre de Chakra solo valen en pantalla, así que `BudgetSheet.tsx` fuerza el diseño ancho al imprimir.
8. **Dirección de la empresa:** una sola constante (`companyData.direccion` = "Av. Los Fresnos 1250 - La Molina"). El Figma dice "Mz H Lt 16". Pendiente de confirmar con el dueño.
9. **Cuentas y QR:** los números de BBVA salen del Figma y están solo en `HOJA_PAGO` (`hoja-presupuesto.ts`). Confirmar antes de enviar presupuestos reales. Sin datos personales de ejemplo del Figma en el código.

## Diferencias que quedan frente al Figma

- Sin "Medidas" ni "P. UNIT." (decisión 1).
- Todo lo de "Ajustes del dueño": etapas, cliente sin caja, total en una barra y plano en la tabla.
- Lora en lugar de Source Serif 4; paleta de marca v2 en lugar de los hex de Figma.
- Si la hoja 1 tiene muchas líneas, crece más allá de un A4 y el navegador la reparte en dos hojas; el pie "Hoja 1 de N" sale una sola vez, al final del bloque (el PDF del servidor sí numera cada página).
- El PDF del servidor escribe Yape, Plin y BBVA en texto (pdfkit no pinta SVG); la web usa los logos.
- La leyenda del anexo en el PDF dibuja las flechas con trazos porque Helvetica estándar no las trae.
- Croquis: la tarjeta de la web usa un SVG de 80 px de alto; el ancho se adapta a la columna.
