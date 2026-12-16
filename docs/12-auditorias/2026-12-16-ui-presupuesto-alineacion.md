# Auditoría UI: alineación en las páginas de presupuestos

Fecha: 2026-12-16. Alcance: `/admin/presupuestos` (lista), `/admin/presupuestos/editor` (generador de hoja A4) y `/admin/presupuestos/ver?numero=PRES-0009` (detalle). Modo demo en `localhost:3000`, medido con `getBoundingClientRect` y capturas a 375, 768 y 1280 px. No se editó código de la app. Para la prueba se guardó un borrador demo (PRES-0009, Constructora Los Andes S.A.C., 3 líneas, con medidas y dibujo 2D en las tres); queda en el almacén demo.

Los valores `x` son coordenadas de la ventana, no del papel. Cuando el ancho es 1280 el papel mide 794 px (x 238 a 1032) y el contenido útil 706 px (x 282 a 988, padding 44 px).

## 1. Resumen

La hoja A4 está bien resuelta en escritorio: todos los bloques de primer nivel comparten exactamente el mismo borde (x 282 a 988 a 1280 px; 124 a 633 a 768; 44 a 331 a 375) y la rejilla del Anexo cumple 3 columnas iguales de 227 px con gap de 12 px y dibujos centrados al píxel. El problema no está en los bordes de los bloques sino en el **inset interno** de cada uno: el mismo borde derecho "visual" aparece en 4 posiciones distintas (943, 972, 976 y 988) y el izquierdo en 3 (282, 294 y 298). A eso se suman un defecto real del encabezado de la hoja a 768 px, un desborde horizontal de la lista a 768 px, el foco invisible en botones marino, y los restos de celeste en la navegación del panel, las etiquetas de estado y las tarjetas.

Lo más grave:

1. Lista a 768 px: la tira de totales desborda y el documento tiene scroll horizontal (19 px). (Alta)
2. Encabezado de la hoja a 768 px: el bloque "PRESUPUESTO / N.º / fecha" baja a una segunda fila y queda pegado a la izquierda con su texto alineado a la derecha, desalineado con el resto. (Alta)
3. Foco de teclado invisible en botones marino (contorno blanco sobre fondo blanco). (Alta, accesibilidad)
4. Cuatro bordes derechos distintos para importes/totales en el editor y en la hoja del detalle. (Media)
5. Fondos y bordes celestes que el dueño no quiere: botón activo "Sitio Web", badge ADMIN GYA, etiqueta de estado "Borrador" y bordes de tarjetas. (Media)
6. Tres márgenes laterales distintos entre lista (88), detalle (80) y editor (147) a 1280 px. (Media)

## 2. Tabla de alineación medida

### 2.1 Hoja A4, página 1 (editor, 3 líneas)

| Bloque | 1280: x izq - der (ancho) | 768: x izq - der (ancho) | 375: x izq - der (ancho) |
|---|---|---|---|
| Papel (`.budget-sheet-page`) | 238 - 1032 (794) | 80 - 677 (597) | 32 - 343 (311) |
| Padding del papel | 40 / 44 | 40 / 44 | 40 / 12 |
| Encabezado (marca + título) | 282 - 988 (706) | 124 - 633 (509), alto 156 (se parte en 2 filas) | 44 - 331 (287) |
| Regla bajo el encabezado | 282 - 988 | 124 - 633 | 44 - 331 |
| Cliente (rejilla 2 col.) | 282 - 988; col. 282-770 y 798-988; gap 28 | 124 - 633 | 44 - 331 (1 col., alto 268) |
| Título "Detalle del presupuesto" | 282 - 988 | 124 - 633 | 44 - 331 |
| Lista de ítems | 282 - 988 | 124 - 633 | 44 - 331 |
| Nota de IGV | 282 - 988 | 124 - 633 | 44 - 331 |
| Notas | 282 - 988 | 124 - 633 | 44 - 331 |
| Total a pagar | 282 - 988 (texto 298 - 389 y 792 - 972) | 124 - 633 | 44 - 331 |
| Términos | 282 - 988 | 124 - 633 | 44 - 331 |
| Pago (QR) | 282 - 988 (contenido 299 - 971) | 124 - 633 | 44 - 331 (alto 332) |
| Firmas | 282 - 988; col. 282-607 y 663-988; gap 56 | 124 - 633 | 44 - 331 |
| Pie | 282 - 988 | 124 - 633 | 44 - 331 |
| Botón Guardar borrador | 282 - 522 (240x48) | 124 - 633 | 44 - 331 |

Resultado: los bloques coinciden entre sí en los tres anchos. Nada sobresale del papel. A 768 px el papel mide 597 px (no 794) y a 375 px el padding lateral baja a 12 px.

### 2.2 Dentro de la tabla de ítems

| Elemento | 1280 (editor) | 768 (editor) | 375 (editor) | 1280 (detalle, solo lectura) |
|---|---|---|---|---|
| Número ("01") | 282 - 314 | 124 - ~156 | 44 - ~76 | 294 - 306 |
| Descripción | 322 - 936 | 164 - ~600 | 84 - ~278 | 294 - 804 (510) |
| Papelera | 944 - 988 (44x44) | a la derecha | a la derecha | no aplica |
| Cantidad (campo) | 322 - 521 (199x44) | 164 - 298 (134) | 44 - 132 (88) | 814 - 862 (48), centrada |
| Precio con IGV (campo) | 533 - 732 (199x44) | 310 - 443 (133) | 144 - 231 (88) | no se muestra |
| Importe (texto) | 744 - 943, alineado a la derecha | alineado a la derecha | 243 - 331 | 872 - 976, alineado a la derecha |

Observaciones: la fila Cant./Precio/Importe arranca en x 322 en escritorio (alineada con la descripción) pero en x 44 a 375 px (alineada con el número); es coherente con el diseño, pero el importe termina a 45 px del borde derecho en escritorio (943 contra 988) mientras la papelera ocupa esa franja. En el detalle el importe termina en 976 (12 px de inset) y en el pie del total en 972 (16 px de inset).

### 2.3 Bordes derechos "visuales" en escritorio (1280)

| Elemento | Borde derecho |
|---|---|
| "SUMINISTRO + INSTALACIÓN", reglas, bloques | 988 |
| Importe en editor | 943 |
| Importe en detalle | 976 |
| Monto del Total a pagar | 972 |
| Contenido del bloque QR | 971 |

Bordes izquierdos del texto: 282 (títulos y reglas), 294 (tabla del detalle, inset 12), 298 (Total a pagar, inset 16), 299 (QR). Además los campos editables tienen 6 px de padding, de modo que el texto que escribe el usuario queda a x 288 mientras la etiqueta "CLIENTE" queda en 282.

### 2.3 Anexo (página 2)

| Medida | 1280 | 768 | 375 |
|---|---|---|---|
| Rejilla | 3 col., 227.3 px, gap 12 | 3 col., 161.7 px, gap 12 | 1 col., 287 px |
| Tarjetas (x) | 282-509, 521-748, 760-987 | 124-286, 298-459, 471-633 | 44-331 |
| Alto de tarjetas | 220 / 220 / 220 | 216 / 216 / 216 | 220 / 204 / 204 |
| Dibujo | 170 px, centro = centro de tarjeta (395, 634, 874), error 0 | centrado | centrado |
| Padding de tarjeta | 12 | 12 | 12 |

Alto de la hoja 2: 1123 px a 1280 y 768, pero 1180 px a 375 (crece, lo esperable). Texto cortado: no se detectó en las tarjetas (scrollHeight igual a clientHeight en las 3).

### 2.4 Páginas (cabecera y contenido)

| Elemento | 1280 | 768 | 375 |
|---|---|---|---|
| Barra de navegación del panel | 56 - 1213 | 56 - 701 | 24 - 351 |
| Lista: contenido | 88 - 1181 | 88 - 669 | 40 - 335 |
| Detalle: contenido | 80 - 1189 | (no medido) | 40 - 335 |
| Editor: cabecera de página | 147 - 1123 (976) | (no medido) | 40 - 335 |
| Lista: tarjetas | 3 col. de 354, gap 16, alto 177 | 2 col. | 1 col. 295, alto 177 o 204 |
| Lista: separación entre secciones | 20 (buscador a totales, totales a gráfico y a tarjetas) | 20 | 20 |
| Detalle: tarjeta lateral | 80 - 528 (448) | 80 - 528 | ancho completo |
| scrollWidth > clientWidth | no (1269 contra 1269) | **sí en la lista**: 776 contra 757; editor 757 contra 757 | no |

## 3. Hallazgos

### H1. Lista: la tira de totales desborda y provoca scroll horizontal a 768 px (Alta)

Evidencia: a 768 px `documentElement.scrollWidth` = 776 y `clientWidth` = 757. El único elemento fuera de la ventana y sin contenedor recortado es el último recuadro ("Rechazado 1 / S/ 7 380,00", `right` = 776). En la captura el recuadro aparece cortado en el borde de la pantalla. A 1280 son 5 recuadros en fila (448 + 4) sin problema; a 375 son 2 columnas.

Cambio: `apps/web/src/screens/Admin/budgets/BudgetStats.tsx`. La rejilla de totales debe pasar a 3 columnas (o `repeat(auto-fit, minmax(150px, 1fr))`) en el rango 480-1023 px, o llevar `minW={0}` y `flexWrap` en lugar de un ancho mínimo fijo por recuadro. Meta: ningún hijo con `right` mayor que el contenedor (669 px a 768).

### H2. Hoja A4: el encabezado se rompe en dos filas a 768 px y el bloque derecho queda mal alineado (Alta)

Evidencia (768 px): el encabezado mide 124-633 y alto 156 px; la marca ocupa 124-428 (alto 70) y el bloque derecho (`.sheet-head-right`: PRESUPUESTO, "N.º …", fecha) baja a la fila siguiente en x 124-341 con `align-items: end`. Resultado: el título "PRESUPUESTO" queda pegado a la izquierda pero "N.º Se asigna al guardar" y la fecha quedan alineados a la derecha de un bloque de 217 px, es decir, sangrados a mitad de página (se ve en la captura a x 210-341). A 375 px el mismo bloque queda a la izquierda con texto alineado a la izquierda (x 44-261), de modo que el comportamiento es distinto en cada ancho. En 1280 px está bien (771-988).

Cambio: `apps/web/src/entities/budget/ui/sheet/SheetParts.tsx` (encabezado de hoja, clase `sheet-head-right`). Dos opciones:

- Mantener marca y título en una sola fila hasta 480 px: reducir el ancho de la marca en 768 (597 px de papel, 509 útiles) para que ambos entren (304 + 217 = 521, faltan unos 12 px; bajar el tamaño de "PRESUPUESTO" de 28 a 24 px o recortar el gap).
- Si se permite el salto de fila, hacer que el bloque derecho ocupe `w="100%"` y alinear su contenido igual que a 375 px (`alignItems="flex-start"` bajo el punto de ruptura y `flex-end` solo cuando comparta fila con la marca).

### H3. Foco de teclado invisible en botones marino (Alta, accesibilidad)

Evidencia: en `/admin/presupuestos`, el botón "Nuevo presupuesto" (fondo #0B1F4B) con `:focus-visible` calcula `outline: solid 2px rgb(255,255,255)`, `outline-offset: 2px`, sin `box-shadow`. El anillo se dibuja fuera del botón, sobre el fondo blanco de la página: no se ve. Los campos de entrada y los enlaces de las tarjetas sí tienen contorno visible (2 px, #3B4A66 y #12285A).

Cambio: receta del botón sólido en `apps/web/src/shared/providers/theme/` (variante usada por "Nuevo presupuesto", "Guardar borrador" y "Marcar como enviado"): usar contorno `#0B1F4B` o coral con `outline-offset: 2px`, o doble anillo (blanco interno + marino externo). Verificar el mismo problema en `Guardar borrador` de la hoja.

### H4. Cuatro bordes derechos distintos para cifras (Media)

Evidencia (1280 px): importe del editor termina en 943; importe del detalle en 976; monto del Total a pagar en 972; "SUMINISTRO + INSTALACIÓN" y todas las reglas en 988. Lo mismo a la izquierda: 282, 294, 298. El ojo lee los importes de la tabla y el total como columnas que no cuadran: 976 contra 972 son 4 px de diferencia, el editor se queda 45 px corto por la columna de la papelera.

Cambio:

- `apps/web/src/entities/budget/ui/sheet/SheetParts.tsx` y `sheetUnits.ts`: unificar el inset horizontal de la tabla del detalle (12 px) con el del recuadro Total (16 px). Propuesta: ambos 16 px, de modo que importe y monto terminen en 972 y el texto empiece en 298.
- `apps/web/src/features/admin/components/budgets/EditableBudgetSheet.tsx`: reservar la columna de la papelera (44 px) también en la fila Cant./Precio/Importe de modo que "Importe" termine en 944 con la papelera dibujada a su derecha, o bien mover la papelera a la fila de descripción y dejar que Importe llegue a 972. Elegir una de las dos; hoy el importe termina en 943 y no coincide con ninguna otra cifra.
- Quitar el padding de 6 px de los campos (o compensarlo con `ml="-6px"`) para que el texto escrito arranque en el mismo x que las etiquetas (282 / 44) y no 6 px a la derecha.

### H5. Etiquetas de columna y valores alineados a lados opuestos en la fila Cant./Precio/Importe (Media)

Evidencia: en el editor las etiquetas "Cant." y "Precio con IGV" están a la izquierda de su columna (x 322 y 533) pero los valores de los campos están alineados a la derecha (`text-align: right`), de modo que a 1280 px el número queda a 150 px de la etiqueta. "Importe" sí está a la derecha. A 375 px pasa igual (etiqueta en x 44, valor pegado en x ~126). En el detalle, "CANT." está centrado sobre el valor (correcto).

Cambio: `EditableBudgetSheet.tsx`, rótulos de la fila de cantidad y precio: `textAlign="right"` junto con el valor (o alinear ambos a la izquierda si se prefiere leer primero la etiqueta). Lo importante es que etiqueta y valor compartan lado, como en el detalle.

### H6. Fondos y bordes celestes (Media; el dueño no los quiere)

Evidencia:

| Dónde | Valor | Elemento |
|---|---|---|
| Barra de navegación del panel (todas las páginas) | fondo `rgb(237, 244, 249)` = #EDF4F9 | Botón activo "Sitio Web" (100x44) |
| Barra de navegación | fondo `rgba(56, 189, 248, 0.12)` y texto celeste | Badge "ADMIN GYA" (117x26) |
| Lista y detalle | fondo #EDF4F9, borde `rgb(213, 224, 234)` = #D5E0EA, texto #3B4A66 | Etiqueta de estado "Borrador" (65x20, 12 px) |
| Lista y detalle | borde #D5E0EA | Tarjetas de la lista, tarjeta lateral del detalle, barra de navegación, etiqueta |
| Detalle | fondo `rgb(213,224,234)` y `rgb(182,198,214)` | Puntos de la línea de historial (SPAN) |

No hay fondos celestes dentro de la hoja A4: los rellenos de la hoja son gris neutro #F4F4F5 (panel de medidas del editor 666x266, chip "Dibujo 2D", tarjetas y leyenda del Anexo, encabezado de la tabla del detalle) y marino #0B1F4B (Total a pagar, Guardar borrador). Esos grises son correctos para la regla del dueño.

Cambio: tokens en `apps/web/src/shared/providers/theme/semanticTokens.ts` y la receta del badge de estado (variante "Borrador", estado neutro): sustituir #EDF4F9 y #D5E0EA por neutros (#F4F4F5 de fondo y #E4E4E7 de borde) en `bg.subtle`/`border.muted` del panel de administración; el nav activo y el badge ADMIN GYA pasan a marino sobre blanco o a neutro. El azul hielo #DCEBF5 de la marca queda para el sitio público, no para estas páginas. Archivos de uso: `apps/web/src/screens/Admin/budgets/BudgetsPanel.tsx`, `BudgetDetailScreen.tsx` (etiqueta de estado) y el componente de navegación del admin.

### H7. Tres márgenes laterales distintos entre las tres páginas (Media)

Evidencia (1280 px): barra de navegación 56-1213; lista 88-1181 (inset 32); detalle 80-1189 (inset 24); editor 147-1123 (centrado, 976 de ancho, inset 91). A 375 px los tres usan 40-335, de modo que el problema es de escritorio. Al pasar de lista a detalle el título salta 8 px a la izquierda y al pasar al editor 67 px.

Cambio: `BudgetsPanel.tsx` (padding 32 px), `BudgetDetailScreen.tsx` (24 px) y `BudgetEditorScreen.tsx` (ancho máximo 976 centrado). Unificar en un solo contenedor (por ejemplo `maxW` 1109 px con el mismo `px`) en las tres; en el editor, mantener el papel centrado pero alinear "Volver a presupuestos" y el título con los de las otras páginas.

### H8. Totales sin el mismo formato monetario (Media)

Evidencia: la lista y la tarjeta de totales del detalle muestran "S/ 7 971,00" (espacio fino como separador de miles y coma decimal), pero la hoja y el PDF muestran "S/ 7,971.00" y los campos del editor "1890.50". En la misma pantalla del detalle conviven "S/ 7 971,00" (tarjeta, 24 px) y "S/ 7,971.00" (hoja, 28 px Lora).

Cambio: usar un solo formateador (`es-PE` con punto decimal, como en la hoja) en `BudgetsPanel.tsx`, `BudgetStats.tsx` y `BudgetDetailScreen.tsx`. Consistente con lo que el cliente verá en la hoja.

### H9. Términos: sangría distinta entre ítems 1 a 8 y los ítems con campo (9 y 10) (Baja)

Evidencia (375 px): el texto de los ítems 1, 3 y 4 empieza en x ~80; el campo de Garantía (ítem 2) en x 57, Plazo (ítem 9) en x 57 y Forma de pago (ítem 10) en x 61, por el ancho distinto del numeral ("10." es más ancho que "2."). A 768 px se ve igual: los campos de los ítems 9 y 10 quedan escalonados.

Cambio: `SheetParts.tsx` (lista de términos): fijar el ancho del numeral (`minW="2ch"` o `w="1.5em"`) y poner la lista como rejilla de 2 columnas (numeral, texto) para que todos los cuerpos arranquen en el mismo x.

### H10. Texto cortado en el campo Cliente a 375 px y marcador truncado en Garantía a 768 (Baja)

Evidencia: a 375 px el campo "Constructora Los Andes S.A.C." (Lora 20 px) tiene `scrollWidth` 298 sobre `clientWidth` 287 y se corta en "S.A.C" en la captura. A 768 px el marcador del campo Garantía "Ej. 1 año en vidrio y 2 años en per…" queda truncado.

Cambio: `EditableBudgetSheet.tsx`: campo Cliente a 17 px bajo `sm` o permitir dos líneas (`textarea` de autoajuste); acortar el marcador de Garantía ("Ej. 1 año en vidrio") o bajar a 13 px en el rango 480-1023 px.

### H11. Tipografía muy pequeña en la hoja (Baja, solo pantalla)

Evidencia: tamaños en la hoja del detalle: 10 px (29 textos: datos de empresa, términos), 10.5 px (QR, Incluye IGV, pie), 11 px (N.º, fecha), 12 px (importes de ítems), 12.5 px (razón social). Las etiquetas del formulario ("CLIENTE", "DNI / RUC", "NOTAS") miden 10 px. Es válido para papel A4 impreso pero en pantalla de 375 px resulta incómodo de leer (el texto de términos a 375 px se ve más grande porque la hoja se reescala, no porque cambie el tamaño).

Jerarquía: Lora para títulos (PRESUPUESTO 28 px, "Detalle del presupuesto" 15 px, nombre de cliente 19 a 20 px, total 28 px) e Inter para el resto: correcto en toda la hoja. Contraste: etiquetas #5B6573 sobre blanco (5.9 a 1), texto principal #0B1F4B: correctos.

Cambio: opcional. En `BudgetSheetPage1.tsx`, subir el mínimo de 10 px a 11 px en las etiquetas de campo para pantalla (con `@media print` conservando el valor actual).

### H12. Tarjetas del Anexo a 375 px con alto distinto (Baja)

Evidencia: a 375 px las 3 tarjetas miden 220, 204 y 204 px (la primera tiene una línea de detalle más). A 768 y 1280 px son iguales (216 y 220 px). La jerarquía interna y el dibujo (centrado) están bien.

Cambio: `SheetParts.tsx` (tarjeta del Anexo): `minH` común o `gridAutoRows="1fr"` en `.sheet-annex-grid` a 1 columna. Es cosmético.

### H13. Detalle: botón "Editar borrador" no ocupa el ancho a 375 px (Baja)

Evidencia: a 375 px "Editar borrador" mide 187x44 y queda a la izquierda, mientras los botones de acción de la tarjeta (261 px) y "Volver a presupuestos" (183 px) tienen anchos distintos entre sí. La cabecera apila volver, título, etiqueta y botón con tres anchos distintos.

Cambio: `BudgetDetailScreen.tsx`: en móvil dar `w="100%"` al botón de editar o dejarlo en la misma fila que el título (`justify="space-between"`), y poner la etiqueta de estado junto al título.

### H14. Lista: la tira de filtros muestra barra de desplazamiento y el chip "Todos (9)" no tiene margen superior consistente (Baja)

Evidencia: a 375 px bajo los filtros aparece una barra de desplazamiento gris visible (x 43-238 en la captura) y los chips miden 91 a 121 px por 44 px, con el contenedor ensanchado a x 36-339 (margen negativo de 4 px) para que el contorno del chip activo no se recorte. A 1280 el contenedor ocupa 84-1185 (también -4 px) mientras el buscador ocupa 88-536; los chips quedan a 88 pero el recuadro de ellos sobresale 4 px de cada lado.

Cambio: `BudgetsPanel.tsx`: ocultar la barra (`scrollbarWidth: "none"`) y reemplazar el margen negativo por padding interno `px="1"` en la fila para mantener la alineación 88/40 exacta.

## 4. Lo que está bien

- Bordes de bloques de la hoja idénticos en los tres anchos (tabla 2.1).
- Rejilla del Anexo: 3 columnas iguales, gap 12, dibujo centrado con error 0, texto sin recorte, alto uniforme en escritorio y tablet.
- Targets: ningún botón, campo, enlace ni chip mide menos de 44 px en las tres páginas (solo el enlace "Saltar al contenido" de 1x1, que es de accesibilidad y aparece al enfocar). Papelera 44x44.
- Espaciado vertical de la lista parejo (20 px entre secciones, 16 px entre tarjetas); jerarquía tipográfica y contraste correctos.
- Sin desborde horizontal en el editor ni en el detalle a ninguno de los tres anchos; en la lista solo a 768 px (H1).
- Sin fondos celestes dentro de la hoja A4; los rellenos son gris neutro y marino.

## 5. Orden sugerido de corrección

1. H1 (desborde de la lista), H2 (encabezado de la hoja a 768) y H3 (foco).
2. H6 (celeste) y H4 (bordes derechos), que son los que el dueño va a notar.
3. H7, H8, H5.
4. H9 a H14 como limpieza.
