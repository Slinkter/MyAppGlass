# Auditoría UX y UI del generador de presupuestos (2026-12-16)

Alcance: `/admin/presupuestos` (lista), `/admin/presupuestos/editor` (hoja A4 editable) y `/admin/presupuestos/ver?numero=PRES-0008` (detalle, creado durante la prueba con 3 líneas, la primera con medidas 1.80 × 1.20 m). Navegador integrado, modo demo, anchos de 375, 768 y 1280 px. No se editó código de la app. Las medidas salen de `getBoundingClientRect()` y `scrollWidth`.

Reglas del negocio respetadas (no se cuestionan): trato de usted, la hoja del cliente sin medidas ni precio unitario, precio de línea con IGV.

## 1. Resumen

El dueño tiene razón: el editor se ve desordenado porque **la tabla de ítems usa una grilla de columnas fijas (`GRID = "7rem 1fr 5rem 7rem 7rem 2.75rem"`, 500 px entre columnas y separaciones) dentro de una hoja que sólo ofrece 509 px útiles a 768 px y 706 px a 1280 px**. La descripción, que es lo que más se escribe, queda con 182 px a 1280 px y con 82 px a 768 px; a 768 px las columnas se salen de la hoja y dejan de alinearse con su cabecera. A 375 px la tabla pasa a una grilla de 2 columnas donde la descripción queda al final, el botón de quitar queda en medio y el botón de medidas desborda la pantalla (35 px de scroll horizontal).

Lo más grave:

1. A 768 px la tabla de ítems se sale de la hoja y las columnas no coinciden con la cabecera (alta).
2. A 375 px hay desborde horizontal real por el botón "Plano 2D: … · 1.80 × 1.20 m" (alta).
3. La descripción de 182 px (1280) y 82 px (768) corta el texto del ítem (alta).
4. En mobile la hoja sólo usa 263 px de 375 por tres capas de relleno (56 px por lado), y el nombre del cliente se corta (media).
5. Las medidas aparecen tres veces en la misma línea del editor (chip, botón y campos) (media).
6. El celeste sigue en 9 sitios del flujo (sección 6).
7. Pedido (1) del dueño: es correcto quitar el dibujo de la tabla y dejarlo sólo en el Anexo; ver hallazgo 8 con el cambio concreto.

## 2. Hallazgos

### H1. Tabla de ítems fuera de la hoja y desalineada a 768 px (ALTA)

Evidencia (768 px, hoja de 597 px, útil 509 px): descripción 82 px de ancho; botón "Quitar ítem 1" en x=674–718 con la hoja terminando en x=677 (sobresale 41 px del papel); `scrollWidth` 757 (ya hay cola de scroll por el nav, ver H12). Cada fila resuelve el `1fr` distinto según su contenido, así que Cant., Precio e Importe de la fila 1, 2 y 3 no caen en la misma vertical ni bajo su cabecera ("PRECIO CON IGV" e "IMPORTE" quedan a la derecha de los campos).

Por qué importa: es la pantalla donde más tiempo se pasa y el dueño ya la ve "mal alineada".

Cambio: `apps/web/src/features/admin/components/budgets/EditableBudgetSheet.tsx`, constante `GRID` (línea 117) y el `display={{ base: "none", md: "grid" }}` de la cabecera (línea 266) y de las filas (línea 302).
- Cambiar el corte de tabla de `md` (768 px) a `lg` (≥ 992 px) o, mejor, usar la grilla `minmax(0,1fr)` para la descripción y reducir las columnas fijas: `"2.5rem minmax(0,1fr) 4rem 6.5rem 6.5rem 2.75rem"` (suma fija 2.5+4+6.5+6.5+2.75 = 22.25 rem = 356 px + 5 separaciones). Con 509 px útiles la descripción tendría ≈ 113 px; sigue siendo poco, por eso se propone el diseño de "tarjeta de línea" (H3) por debajo de 1024 px.
- Poner `minW="0"` en la celda de descripción para que el `1fr` no crezca por contenido.

### H2. Desborde horizontal a 375 px por el botón de medidas (ALTA)

Evidencia (375 px): botón "Plano 2D: Corrediza 2 hojas · 1.80 × 1.20 m" mide 352 px y llega a x=408 con la pantalla en 375 y la hoja terminando en x=335; `documentElement.scrollWidth` pasa a 407 > 375. El texto se corta en pantalla.

Por qué importa: en teléfono el ancho de la página se vuelve más grande que la pantalla y todo se desplaza de lado.

Cambio: `EditableBudgetSheet.tsx` líneas 428–439. El `Button` no admite salto de línea. Poner `maxW="full"`, `whiteSpace="normal"`, `textAlign="left"`, `h="auto"`, `py="2"`, y acortar la etiqueta a `Plano 2D · 1.80 × 1.20 m` (sin el nombre de apertura, que ya está en el selector al abrirse).

### H3. La descripción no es la protagonista de la línea (ALTA)

Evidencia: 182 px a 1280 px (26 % del ancho útil de 706 px), 82 px a 768 px, 263 px a 375 px pero **ubicada tercera** (`order={{ base: 3 }}`): el orden en mobile es número+dibujo, cantidad, precio, importe, papelera, y recién después la descripción. La descripción de 4 líneas llega a 117 px de alto a 1280 px.

Por qué importa: se escribe primero la descripción; hoy es lo último que se ve en teléfono y lo más angosto en escritorio.

Cambio: rediseñar la línea en dos filas, para todos los anchos:
- Fila 1: `01` + descripción a todo el ancho (`gridColumn: 1 / -1`) + papelera a la derecha.
- Fila 2: Cant. · Precio con IGV · Importe (3 columnas iguales) alineados a la derecha, con etiquetas visibles sólo en mobile.
- Fila 3 (sólo editor): botón de medidas.
Así los 3 números quedan debajo de la cabecera "CANT. / PRECIO CON IGV / IMPORTE" que se mantiene a partir de `md`, la descripción usa 706 px y desaparece H1. Quitar `order` de la descripción.

### H4. Medidas repetidas tres veces en cada línea (MEDIA)

Evidencia: con 1.80 × 1.20 m aparecen (a) el chip "1.80 × 1.20 m" bajo la descripción (líneas 336–351), (b) el botón "Plano 2D: Corrediza 2 hojas · 1.80 × 1.20 m" (línea 437) y (c) los campos Ancho/Alto cuando se abre. Además el texto de ayuda dice "El plano con cotas se ve en la columna Referencia" (línea 537), que desaparece si se acepta H8.

Cambio: dejar sólo el botón con el resumen (b) y los campos (c). Eliminar el chip (a) del editor y el hueco `SHEET_CHIP_H` que lo reserva en `SheetItemsTable` (`SheetParts.tsx` línea 239).

### H5. Hoja en mobile: sólo 70 % del ancho útil (MEDIA)

Evidencia (375 px): `div` del layout con 24 px de relleno + contenedor del editor con 16 px (`px={{ base: "4" }}`, `BudgetEditorScreen.tsx` línea 155) + hoja con 16 px (`px={{ base: "4" }}`, `SheetParts.tsx` línea 35). Hoja de 295 px, campos de 263 px. El campo "Nombre o razón social" (fuente `xl`, serif) corta el texto: "Constructora Los Álamos S" (`scrollWidth > clientWidth`). Los dos campos de DNI/RUC y teléfono quedan en columnas separadas cuando podrían compartir fila a 375 px.

Cambio:
- `BudgetEditorScreen.tsx` línea 155: en mobile `px="0"` sólo para el contenedor de la hoja, o `mx="-2"` en la hoja, para recuperar ≈ 32 px por lado.
- `EditableBudgetSheet.tsx` línea 228: `fontSize={{ base: "lg", md: "xl" }}` en el nombre del cliente, y permitir que el campo haga varias líneas (usar `Texto` con 1 fila automática) en vez de recortar.
- `SheetParts.tsx` línea 108: `gridTemplateColumns={{ base: "1fr 1fr", md: ... }}` para que DNI/RUC y Teléfono compartan fila en 375 px; Dirección ocupa la fila entera.

### H6. Cifra "TOTAL A PAGAR" se parte en dos líneas a 375 px (MEDIA)

Evidencia: "S/" y "4,110.50" quedan en dos líneas porque el monto es de 28 px dentro de 263 px junto a la etiqueta. `SheetParts.tsx` línea 274.

Cambio: `SheetTotal` con `flexWrap="wrap"` y el monto con `whiteSpace="nowrap"` y `fontSize={{ base: rem(22), md: rem(28) }}`; la etiqueta pasa arriba si no cabe.

### H7. Targets táctiles menores de 44 px (MEDIA)

Evidencia medida en el editor (los demás botones y campos miden ≥ 44 px):
- "Vigencia en días": 56 × 32 px (`enFrase`, línea 164: `minH="8"`).
- "Garantía", "Plazo de instalación", "Forma de pago": 36 px de alto (`minH="9"`, líneas 184, 205).

Por qué importa: son campos que se tocan con el dedo en obra; DESIGN.md exige ≥ 44 px (AGENTS.md §4).

Cambio: `minH="11"` en las tres condiciones. Para la vigencia, mantener `minH="11"` y `minW="14"`; como va en línea, alinear con `verticalAlign: "middle"` para no deformar la interlínea de la cláusula 1.

### H8. Dibujo 2D en la tabla vs Anexo (pedido 1 del dueño) (MEDIA, recomendación: aprobar)

Evidencia: en el detalle, la columna REFERENCIA de la tabla del cliente (104 px) muestra el plano de la línea 1 y queda vacía en las líneas 2 y 3, de modo que la tabla tiene una columna con un hueco en la mayoría de las filas. El mismo plano aparece en "Anexo · Croquis por ambiente" (hoja 2). A 375 px el plano ya está oculto en el detalle (`display: none`, `SheetParts.tsx` línea 228), así que en mobile sólo se ve en el Anexo y nadie lo echa de menos. En el editor la columna REFERENCIA (112 px) es la que estrecha la descripción (H1).

Cambio propuesto (mantiene la regla de no mostrar medidas):
1. `SheetParts.tsx`: quitar la columna `REFERENCIA` de `SheetTableHead` y `SheetItemsTable`; el número (`it.n`) pasa a una columna angosta `ÍT.` de 2 rem; quitar `SHEET_COLS.ref` y `SHEET_CHIP_H` de `sheetUnits.ts` y el `<Box h={SHEET_CHIP_H}>` de la línea 239. Resultado: la descripción gana 104 px en la hoja del cliente.
2. `EditableBudgetSheet.tsx`: quitar `SheetVanoDrawing` con cotas de la celda de referencia (líneas 311–317) y mostrar la vista previa **dentro del panel "Agregar medidas y plano 2D"**, al lado de los campos Ancho/Alto (a la derecha en escritorio, debajo en mobile). Así quien escribe ve el dibujo con cotas sólo mientras trabaja la medida, y la fila queda limpia. Cabecera del editor: cambiar `REFERENCIA` por `ÍT.`.
3. Dejar el texto del panel: "El plano se imprime sin medidas en el Anexo, hoja 2".
4. Alinear el código del Anexo: hoy la tarjeta dice `V-01` mientras la tabla dice `01`; usar el mismo identificador en ambos (por ejemplo `01` en la tabla y `Ítem 01` en la tarjeta).

### H9. Hoja 1 supera un A4 y deja el Anexo medio vacío (BAJA)

Evidencia: en el detalle con 3 líneas, la hoja 1 mide 1243 px de alto (A4 = 1123 px a 96 dpi) y la hoja 2 (Anexo) tiene una sola tarjeta de 1/3 del ancho en una hoja casi vacía. Sin la fila "Cada precio ya incluye IGV…" ni el bloque de notas la hoja cabe; con 3 líneas ya se parte al imprimir.

Cambio: reducir el relleno vertical `py={rem(40)}` y el `gap` (`SheetPaper`) o permitir que el pie vaya a hoja 2 junto al Anexo cuando hay croquis. Confirmar con una impresión real (no medida aquí).

### H10. Términos y condiciones: numeración partida y texto de 10 px (BAJA)

Evidencia: en el editor, la cláusula 1 muestra "1." en una línea y el texto debajo (el campo inline-block rompe la línea base); las cláusulas 9 y 10 tienen su campo desplazado respecto al texto de las 3 y 4 (sangría distinta). El texto de términos mide 10 px (mínimo de la hoja: 10 px en todo el bloque de la hoja, 63 elementos < 12 px en el detalle). En mobile la hoja ocupa 295 px y el texto de 10 px es legible sólo a la fuerza.

Cambio: `SheetParts.tsx` `SheetTerms` línea 285: alinear el número con `minW="1.5rem"` y `align="baseline"`; en la cláusula 1 del editor (`EditableBudgetSheet.tsx` línea 166) envolver el campo con `display: inline-flex` y no `inline-block`. En pantalla (no en el PDF) subir los términos a `rem(11)` con `base`.

### H11. Jerarquía: el botón "Guardar" está 3883 px más abajo en mobile (MEDIA)

Evidencia: a 375 px el botón único está en y≈3883 de una página de ≈ 4100; en 1280 px a y≈2100. No hay total visible mientras se escribe.

Cambio: barra fija inferior (sólo editor, `data-noprint`) con "Total S/ …" y el botón "Guardar borrador" en mobile; en escritorio dejar el botón al pie. Archivo: `EditableBudgetSheet.tsx` líneas 602–630 (`position="sticky" bottom="0"`).

### H12. AdminNav desborda a 375 y 768 px (BAJA)

Evidencia: los enlaces del nav miden hasta x=865 a 768 px y x=621 a 375 px (barra con scroll interno); a 768 px `scrollWidth` 757 y 1280 px 1269 son normales por la barra de scroll. A 375 sólo se ven "Sitio Web", un ícono y "ADMIN GYA"; el resto del menú queda fuera de la vista sin indicación.

Cambio: fuera del alcance del generador, pero conviene una señal de desplazamiento (degradado no se permite en componentes: usar una flecha o fondo `border`). Archivo: `apps/web/src/widgets/AdminNav/AdminNav.tsx`.

### H13. Detalle: columna única de 28 rem y hoja bajo el pliegue (BAJA)

Evidencia (1280 px): la tarjeta de totales y acciones mide 28 rem y a su derecha quedan ≈ 700 px vacíos; la hoja A4 empieza a ≈ 600 px de altura, después de 9 acciones. A 375 px funciona bien (sin desborde, botones de 48 px).

Cambio: `BudgetDetailScreen.tsx` líneas 196–313: en `lg` usar dos columnas (`gridTemplateColumns="26rem 1fr"`), tarjeta fija a la izquierda y hoja a la derecha con la tarjeta `position: sticky`. El título "Hoja A4" (línea 309) es un `h2` suelto sin función; se puede quitar.

### H14. Aviso interno de IGV debajo de la tabla (BAJA)

Evidencia: línea de 12 px "Cada precio ya incluye IGV: el total es la suma. Desglose interno, no se muestra al cliente: subtotal S/ 3,483.47 + IGV S/ 627.03." justo entre "Agregar línea" y "NOTAS"; se confunde con contenido de la hoja.

Cambio: moverlo a una franja `data-noprint` con borde punteado `border.default` bajo el botón de guardar o junto al total, con el prefijo "Sólo para usted:" (`EditableBudgetSheet.tsx` líneas 572–576).

### H15. Precios sin formato y sin sufijo (BAJA)

Evidencia: el campo de precio muestra `1450.5` mientras el importe muestra `S/ 1,450.50`; no hay prefijo "S/" en el campo.

Cambio: `inputMode="decimal"` ya está bien; al perder el foco (`onBlur`) dar formato a 2 decimales y mostrar "S/" como adorno a la izquierda del campo (`EditableBudgetSheet.tsx` línea 379).

## 3. Responsividad por ancho

### 1280 px (escritorio)
- Sin desborde horizontal (`scrollWidth` 1269 con barra de scroll).
- Hoja fija de 794 px centrada (x=238–1032): hay ≈ 240 px de margen vacío por lado; se ve correcto.
- Cliente 2 × 2 ordenado (nombre 488 px, DNI/RUC 190 px).
- Fallos: descripción 182 px de 706 (H3), tres campos de condiciones de 36 px de alto (H7), medidas triplicadas (H4), botón Guardar en y≈2100.
- Detalle: dos hojas de 794 px, la 1 con 1243 px de alto (H9); columna izquierda de 28 rem y vacío a la derecha (H13).

### 768 px (tablet)
- Hoja de 597 px; útil 509 px. Se muestra la grilla de 6 columnas de escritorio (`md`).
- Descripción 82 px, texto cortado a la mitad; papelera fuera del papel (x=674–718, papel termina en 677); columnas no alineadas con la cabecera (H1).
- Nombre del cliente recortado por el ancho (291 px).
- Targets de 36 y 32 px (H7).

### 375 px (mobile)
- Hoja 295 px; campos de 263 px (H5). Nombre del cliente cortado.
- Desborde real: botón de medidas con 352 px y `scrollWidth` 407 (H2).
- Línea: orden número/dibujo → cantidad → precio → importe → papelera → descripción → chip → botón (H3). La papelera ocupa 128 px de ancho, centrada entre campos.
- Total partido en dos líneas (H6); términos de 10 px (H10); guardar a 3883 px (H11).
- Detalle: sin desborde, botones de 48 px, plano oculto en la tabla (sólo se ve en el Anexo).
- Lista (`/admin/presupuestos`): sin desborde (sólo se revisó a 1280 px por el celeste; a 375 px no se midió).

El panel quedó con el preset `desktop`.

## 4. Pedido 2: dónde queda el celeste / azul hielo

Valores: `hielo.50` #F7F9FB (casi blanco), `hielo.100` #EDF4F9, `hielo.200` #DCEBF5. Tokens que lo reparten: `sheet.tint`, `bg.subtle` (ambos → `hielo.100`), `bg.tint` y `bg.hielo` (→ `hielo.200`), `surface.icon`, `border.subtle`, en `apps/web/src/shared/providers/theme/semanticTokens.ts` (líneas 12–16, 31–36, 83).

En el generador (editor):
1. **Foco de todos los campos y áreas de texto**: `bg: "hielo.100"` en `_focus` de `Campo` y `Texto` — `EditableBudgetSheet.tsx` líneas 64 y 86. Un fondo celeste al escribir sobre el papel (cliente, ítems, notas, condiciones).
2. **Fila par de la tabla de ítems**: `bg={i % 2 === 1 ? "hielo.50" : "white"}` — línea 296 (apenas perceptible, #F7F9FB, pero el dueño lo verá gris azulado en la fila 2).
3. **Panel "Agregar medidas y plano 2D"**: `bg="hielo.100"` — línea 445 (el bloque celeste más grande del editor).
4. **Cabecera de la tabla de ítems**: `bg="sheet.tint"` — línea 269.
5. **Chip de medidas** (`1.80 × 1.20 m`): `bg="sheet.tint"` — línea 343.

En la hoja compartida (editor, detalle e impresión), `SheetParts.tsx`:
6. `SheetTableHead` (cabecera de tabla): `bg="sheet.tint"` — línea 211.
7. Círculos de etapas pendientes (3 y 4): `bg="sheet.tint"` — línea 159.
8. Tarjetas del Anexo: `bg="sheet.tint"` — línea 422.
9. Franja de leyenda del Anexo ("F = paño fijo … Total 1 vanos"): `bg="sheet.tint"` — línea 435.

En el resto del flujo:
10. **Lista, "Total cotizado"** (cifra grande): `bg="bg.hielo"` (#DCEBF5, el celeste más fuerte de la pantalla) — `screens/Admin/budgets/BudgetStats.tsx` línea 18.
11. Pistas de las barras "Cotizado por mes": `bg="bg.subtle"` — `BudgetStats.tsx` línea 39 (4 barras, #EDF4F9).
12. Insignia de estado "Borrador" (variante `neutral`): `bg: "bg.subtle"` — `shared/providers/theme/recipes/badge.recipe.ts` línea 41; también `ink` usa `bg.tint` (línea 47).
13. Tarjetas de la lista al pasar el cursor: `_hover={{ bg: "bg.subtle" }}` — `BudgetsPanel.tsx` línea 175.
14. Botones "Sitio Web" (activo) y píldora "ADMIN GYA" del `AdminNav` (`bg.subtle`, texto azul claro): `widgets/AdminNav/AdminNav.tsx` líneas 82 y 125.
15. Detalle: la insignia "Borrador" de la cabecera y la hoja A4 (puntos 6 a 9).

Cambio concreto (una sola decisión, sin tocar página por página):
- Si el dueño quiere quitar el celeste del flujo de presupuestos: en `semanticTokens.ts` apuntar `sheet.tint` a un gris cálido neutro existente (por ejemplo `brand.line` o `neutral.50` si existe; confirmar con el manual de marca, el color no está en la paleta v2 y hay que pedirlo al dueño) o a `white` con borde `sheet.line`. Con ese solo cambio salen los puntos 4, 5, 6, 7, 8 y 9.
- Foco: reemplazar `_focus: { bg: "hielo.100", … }` por `_focus: { bg: "transparent", borderColor: "brand.marino", boxShadow: "0 1px 0 0 {colors.brand.marino}" }` (el filete marino ya alcanza como señal; el `ring.primary` del tema está en `marino.700`).
- Fila par: quitar el `bg` alterno (los filetes `brand.line` ya separan filas).
- Panel de medidas: `bg="white"` con `border="1px solid"` `brand.line` (ya lo tiene) y un borde izquierdo marino de 3 px para marcar que es una zona de trabajo.
- Total cotizado y barras de la lista: `bg.surface` con borde y cifra en marino; las pistas de las barras con `border.default`.

Nota: `bg.hielo` y `bg.subtle` también se usan fuera de presupuestos (Inventario, Ventas, Blog, Sistemas), así que cambiar los tokens globales afecta todo el panel admin; conviene cambiar sólo `sheet.tint` y los usos puntuales listados.

## 5. Propuesta ordenada de mejoras

Prioridad alta (resuelve el "desorden y mala alineación"):
1. **Rediseñar la línea de ítem en dos filas** (H1, H3): descripción a todo el ancho, debajo cantidad, precio e importe alineados bajo su cabecera; papelera arriba a la derecha. Archivo: `EditableBudgetSheet.tsx` (`GRID`, filas, cabecera).
2. **Arreglar el desborde de 375 px** (H2): botón de medidas con texto que se parte y etiqueta corta.
3. **Quitar el dibujo 2D de la tabla y dejarlo sólo en el Anexo** (H8) y mostrar su vista previa dentro del panel de medidas; quitar la columna REFERENCIA y el chip (H4).
4. **Dar a la hoja el ancho útil en mobile** (H5): 263 → ≈ 327 px; nombre del cliente sin recorte.

Prioridad media:
5. Targets de 44 px en vigencia, garantía, plazo y pago (H7).
6. Quitar el celeste: `sheet.tint` neutro, foco sin fondo, fila par y panel de medidas en blanco, "Total cotizado" y barras de la lista (sección 4).
7. Barra fija inferior con total y "Guardar borrador" en mobile (H11).
8. Total a pagar que no se parta (H6).

Prioridad baja:
9. Numeración de términos y la cláusula 1 con campo inline (H10).
10. Detalle en dos columnas en `lg` y quitar el `h2 "Hoja A4"` (H13).
11. Aviso interno de IGV con formato propio y precios con formato y "S/" (H14, H15).
12. Hoja 1 más compacta o pie junto al Anexo (H9); señal de scroll del AdminNav en mobile (H12).

Verificación sugerida tras los cambios: `pnpm run typecheck && pnpm run lint && pnpm run build`, y repetir esta medición (`scrollWidth ≤ innerWidth` a 375/768/1280, descripción ≥ 320 px a 1280 y ≥ 240 px a 768, ningún target < 44 px) y una impresión real de PRES con 3 líneas y 1 plano.
