# Simulacro de 20 presupuestos en el editor A4

Estado: ejecutado · Fecha: 2026-12-15 · Rama: `feat/editor-hoja-a4` · Modo demo (`NEXT_PUBLIC_DEMO=true`, en memoria).

Se reescribieron 20 presupuestos históricos (base Ronda 4, selección del Anexo A, todos los tipos de producto) como `SIMULACRO NN`. Los totales originales coinciden con la base. Las descripciones están reescritas, las medidas son inventadas y el precio de cada línea se escribió a mano, sin motor de precios. Los PDF quedan en `docs/06-presupuestos/simulacros/`, fuera de git: 20 de cliente y 14 de dibujos (los 6 simulacros sin vanos dibujables no generan hoja de dibujos).

| Simulacro | Doc. base | Tipo | N.º en demo | Total original (S/) | Total en la web (S/) | Diferencia | Ítems | Dibujo generado |
| --- | --- | --- | --- | ---: | ---: | ---: | ---: | --- |
| 01 | P0243 | Ventanas de escalera, templado | PRES-0007 | 4650.00 | 4650.00 | 0.00 | 5 | sí (5 vanos) |
| 02 | P0575 | Ventanas varias y 1 mampara | PRES-0008 | 3590.39 | 3590.39 | 0.00 | 7 | sí (7 vanos) |
| 03 | P0667 | Ventanas corredizas y paños fijos | PRES-0009 | 6924.00 | 6924.00 | 0.00 | 4 | sí (4 vanos) |
| 04 | P0549 | Mampara corrediza, templado | PRES-0010 | 6688.00 | 6688.00 | 0.00 | 1 | sí (1 vano) |
| 05 | P0119 | Mixto: pasamanos, láminas arenadas, mampara arenada, terraza policarbonato | PRES-0011 | 8230.00 | 8230.00 | 0.00 | 7 | sí (1 vano) |
| 06 | P0295 | Mampara templado 10 mm | PRES-0012 | 2920.00 | 2920.00 | 0.00 | 1 | sí (1 vano) |
| 07 | P0775 | Puerta de ducha y servicio de recorte | PRES-0013 | 1220.00 | 1220.00 | 0.00 | 2 | sí (1 vano) |
| 08 | P0789 | Instalación de perfiles y 2 puertas de ducha | PRES-0014 | 3040.00 | 3040.00 | 0.00 | 5 | sí (5 vanos) |
| 09 | P0641 | Puerta de ducha y ventanas de baño empavonadas | PRES-0015 | 1670.00 | 1670.00 | 0.00 | 2 | sí (2 vanos) |
| 10 | P0509 | Puerta de cocina arenada y vidrios bronce | PRES-0016 | 1452.00 | 1452.00 | 0.00 | 2 | sí (1 vano) |
| 11 | P0740 | Puertas arenadas, puerta de ducha y vidrio fijo | PRES-0017 | 3700.00 | 3700.00 | 0.00 | 4 | sí (4 vanos) |
| 12 | P0678 | Baranda de acero con cristal templado | PRES-0018 | 5500.00 | 5500.00 | 0.00 | 1 | no |
| 13 | P0717 | Baranda de acero inoxidable para baño | PRES-0019 | 450.00 | 450.00 | 0.00 | 1 | no |
| 14 | P0566 | Parapeto cortaviento de cristal | PRES-0020 | 4200.00 | 4200.00 | 0.00 | 1 | no |
| 15 | P0545 | Celosías de aluminio | PRES-0021 | 605.00 | 605.00 | 0.00 | 1 | no |
| 16 | P0220 | Muro cortina y revestimiento | PRES-0022 | 76000.00 | 76000.00 | 0.00 | 2 | no |
| 17 | P0501 | Garruchas, perfiles, tope y cristales | PRES-0023 | 665.00 | 665.00 | 0.00 | 5 | sí (2 vanos) |
| 18 | P0118 | Dos cristales con arenado | PRES-0024 | 3770.00 | 3769.99 | -0.01 | 2 | sí (2 vanos) |
| 19 | P0439 | Techo de aluminio con policarbonato | PRES-0025 | 850.00 | 850.00 | 0.00 | 1 | no |
| 20 | P0321 | Vitrina corrediza | PRES-0026 | 150.00 | 150.00 | 0.00 | 1 | sí (1 vano) |

Todas las diferencias están dentro de ±S/ 0,10 (máximo 0,01).

## Cómo se escribió
- El editor suma el IGV al subtotal, así que el precio unitario escrito es el precio final original ÷ 1,18 (a céntimos). Una línea de cantidad 1 absorbe el redondeo.
- Cada ventana, puerta o mampara con dibujo va en su propia línea (cantidad 1), porque las medidas y el dibujo son por línea. Donde el original traía una línea global, el total se repartió según el Anexo A.
- El simulacro 04 usa 3,6 × 2,4 m tal como lo fija el Anexo A (el ancho excede el rango 0,4–2,8 m del prompt).

## Huecos del editor
Aperturas disponibles hoy: fija, corrediza2/3/4, fijo_corrediza, proyectante, batiente, ducha. Estos tipos se escribieron sin dibujo:

| Simulacro | Tipo sin dibujo | Dibujo que faltaría |
| --- | --- | --- |
| 12 | Baranda de acero con cristal | Elevación de baranda: paños de cristal sobre parantes y pasamanos |
| 13 | Baranda de acero inoxidable (accesorio) | Ninguno: es un accesorio, basta la línea de texto |
| 14 | Parapeto cortaviento | Elevación de parapeto: cristal con perfil perimetral y anclaje |
| 15 | Celosías de aluminio | Elevación de celosía: lamas horizontales con separación |
| 16 | Muro cortina y revestimiento | Fachada modulada: cuadrícula de paños y paneles |
| 19 | Techo de aluminio con policarbonato | Planta o corte de cobertura: planchas y estructura |
| 05, 07, 10, 17 | Pasamanos, láminas, servicios, vidrios bronce pulidos, garruchas, perfiles, tope | Ninguno: son líneas de servicio o accesorio |

Además, en el simulacro 05 la terraza de policarbonato y en el 10 los 4 vidrios pulidos quedan solo como texto.

## Hallazgos del editor
1. El editor trata el precio escrito como neto: la hoja del cliente muestra importes por línea sin IGV, y los originales eran precios finales. Hay que escribir precio ÷ 1,18 para cuadrar.
2. Los dibujos usan proporción nominal por apertura (regla del dueño, AGENTS.md §3): no escalan con las medidas. El criterio «escalan con las medidas» del prompt contradice esa regla.
3. Sin vanos con dibujo no se genera hoja de dibujos, así que no existe `simulacro-NN-dibujos.pdf` en 12–16 y 19.
4. No existe «nota interna»: el campo Notas va a la hoja del cliente, así que «SIMULACRO» queda impreso en los PDF.
5. La hoja del cliente lleva «BORRADOR: no válido como presupuesto» mientras no se envía.
6. Las condiciones (plazo, garantía, pago) salen como líneas vacías en el PDF si no se escriben.
7. Hay un 404 de recurso en consola durante la corrida, sin identificar y sin efecto visible.
8. La hoja de dibujos con 8 o más vanos solapa la fila inferior con el pie de página (observado en la corrida anterior de 12 ventanas; esta selección no pasa de 7).
9. Los PDF se generaron con `page.pdf()` en modo print sobre el detalle (equivale a `window.print()`), usando el Chrome del sistema porque Playwright no tenía su navegador.
