# Retoque de fotos de ventana: inventario e instrucciones para un agente

Fecha: 2026-12-21. Origen: galería de `/servicios/ventana`. Las fotos de `originales/` son copias en JPG; no se editan.

## 1. Problema

El marco de la galería rellena el espacio y recorta lo que sobra (`object-fit: cover`), y su forma cambia según el equipo:

| Equipo | Ventana de prueba | Marco | Proporción |
| --- | --- | --- | --- |
| Móvil | 360×800 | 349×248 | 1,41:1 |
| Tablet vertical | 768×1024 | 527×670 | 0,79:1 |
| Tablet horizontal | 1024×768 | 783×414 | 1,89:1 |
| Escritorio | 1280×800 | 1039×446 | 2,33:1 |
| Escritorio | 1440×900 | 1162×546 | 2,13:1 |

Ninguna imagen calza en todos esos marcos.

## 2. Recomendación por equipo

Primero cambiar el marco a **4:3 en los tres** y mostrar la foto completa (`object-fit: contain`, fondo `bg.subtle`). Es un cambio de código, pendiente de aprobación del dueño. Después, el retoque solo quita las franjas.

| Equipo | Marco propuesto | Imagen a entregar | Cuidado |
| --- | --- | --- | --- |
| Móvil | Ancho completo, 4:3 (≈349×262) | 1600×1200 | La ventana debe ocupar el centro y distinguirse en pantalla chica. |
| Tablet | 4:3 en vertical y horizontal | 1600×1200 | Las miniaturas van debajo en vertical para no angostar la foto. |
| Escritorio | 4:3 con alto máximo ≈ 70 % de la pantalla, centrado | 2400×1800 solo si el original lo permite | No ampliar por encima de la resolución original. |

## 3. Instrucciones para el agente

Ver [`PROMPT.md`](PROMPT.md): escritorio 4:3 y celular 4:5, en WebP.

## 4. Inventario

Las cuatro columnas de equipo indican cuánto de la foto se ve **hoy**.

| Archivo | Sistema | Tamaño | Móvil | Tablet V | Tablet H | Escritorio | Acción | Prioridad |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| nova-01 | Nova n.º 1 | 1920×1440 | 95 % | 59 % | 71 % | 57 % | Usar tal cual | — |
| nova-02 | Nova n.º 2 | 1920×1677 | 81 % | 69 % | 61 % | 49 % | Ampliar a 4:3 (a los lados, 14 % nuevo) | 1 |
| nova-03 | Nova n.º 3 | 1920×2560 | 53 % | 95 % | 40 % | 32 % | Ampliar a 4:3 (a los lados, 44 % nuevo) | 2 |
| nova-04 | Nova n.º 4 | 1350×1800 | 53 % | 95 % | 40 % | 32 % | Ampliar a 4:3 (a los lados, 44 % nuevo) | 2 |
| nova-05 | Nova n.º 5 | 967×1306 | 53 % | 94 % | 39 % | 32 % | Ampliar a 4:3 (a los lados, 44 % nuevo) | 2 |
| nova-06 | Nova n.º 6 | 1920×1337 | 98 % | 55 % | 76 % | 62 % | Ampliar a 4:3 (arriba y abajo, 7 % nuevo) | 1 |
| nova-07 | Nova n.º 7 | 1775×1792 | 70 % | 80 % | 52 % | 43 % | Ampliar a 4:3 (a los lados, 26 % nuevo) | 1 |
| nova-08 | Nova n.º 8 | 1920×1933 | 70 % | 80 % | 53 % | 43 % | Ampliar a 4:3 (a los lados, 26 % nuevo) | 1 |
| nova-09 | Nova n.º 9 | 1920×2447 | 56 % | 99 % | 42 % | 34 % | Ampliar a 4:3 (a los lados, 41 % nuevo) | 2 |
| nova-10 | Nova n.º 10 | 1920×2560 | 53 % | 95 % | 40 % | 32 % | Ampliar a 4:3 (a los lados, 44 % nuevo) | 2 |
| nova-11 | Nova n.º 11 | 1920×2560 | 53 % | 95 % | 40 % | 32 % | No modificar | — |
| nova-12 | Nova n.º 12 | 1920×2560 | 53 % | 95 % | 40 % | 32 % | Ampliar a 4:3 (a los lados, 44 % nuevo) | 2 |
| nova-13 | Nova n.º 13 | 1920×1440 | 95 % | 59 % | 71 % | 57 % | Usar tal cual | — |
| serie20-01 | Serie 20 n.º 1 | 1200×896 | 95 % | 59 % | 71 % | 57 % | No modificar | — |
| serie25-01 | Serie 25 n.º 1 | 1920×2560 | 53 % | 95 % | 40 % | 32 % | Ampliar a 4:3 (a los lados, 44 % nuevo) | 2 |
| serie25-02 | Serie 25 n.º 2 | 1920×2560 | 53 % | 95 % | 40 % | 32 % | Ampliar a 4:3 (a los lados, 44 % nuevo) | 2 |
| serie25-03 | Serie 25 n.º 3 | 1920×1080 | 79 % | 44 % | 94 % | 76 % | Ampliar a 4:3 (arriba y abajo, 25 % nuevo) | 1 |
| serie25-04 | Serie 25 n.º 4 | 1920×2560 | 53 % | 95 % | 40 % | 32 % | Ampliar a 4:3 (a los lados, 44 % nuevo) | 2 |
| serie25-05 | Serie 25 n.º 5 | 1920×2560 | 53 % | 95 % | 40 % | 32 % | Ampliar a 4:3 (a los lados, 44 % nuevo) | 2 |
| serie25-06 | Serie 25 n.º 6 | 1920×2560 | 53 % | 95 % | 40 % | 32 % | No modificar | — |
| serie25-07 | Serie 25 n.º 7 | 1920×2560 | 53 % | 95 % | 40 % | 32 % | Ampliar a 4:3 (a los lados, 44 % nuevo) | 2 |
| serie25-08 | Serie 25 n.º 8 | 1920×2560 | 53 % | 95 % | 40 % | 32 % | Ampliar a 4:3 (a los lados, 44 % nuevo) | 2 |
| serie35-01 | Serie 35 n.º 1 | 1920×1572 | 87 % | 65 % | 65 % | 52 % | Ampliar a 4:3 (a los lados, 8 % nuevo) | 1 |
| serie35-02 | Serie 35 n.º 2 | 1920×2560 | 53 % | 95 % | 40 % | 32 % | Ampliar a 4:3 (a los lados, 44 % nuevo) | 2 |
| serie35-03 | Serie 35 n.º 3 | 1920×2560 | 53 % | 95 % | 40 % | 32 % | Ampliar a 4:3 (a los lados, 44 % nuevo) | 2 |
| serie62-01 | Serie 62 n.º 1 | 1920×1572 | 87 % | 65 % | 65 % | 52 % | No modificar | — |
| serie3831-01 | Serie 3831 n.º 1 | 1200×896 | 95 % | 59 % | 71 % | 57 % | No modificar | — |

Archivos idénticos: serie25-01 = serie25-04; serie35-01 = serie62-01.

## 5. Fotos y notas

### nova-01 — Nova n.º 1

<img src="originales/nova-01.jpg" width="260" alt="nova-01">

- **Acción:** Usar tal cual
- **Nota:** Paredes lisas y piso de madera. Fácil.
- **Archivo original:** `services-products-01.Ventanas-nova-a10.webp`

### nova-02 — Nova n.º 2

<img src="originales/nova-02.jpg" width="260" alt="nova-02">

- **Acción:** Ampliar a 4:3 (a los lados, 14 % nuevo)
- **Nota:** Dos vanos. Continuar pared lisa y piso; no crear un tercer vano.
- **Archivo original:** `services-products-01.Ventanas-nova-a7.webp`

### nova-03 — Nova n.º 3

<img src="originales/nova-03.jpg" width="260" alt="nova-03">

- **Acción:** Ampliar a 4:3 (a los lados, 44 % nuevo)
- **Nota:** Pared a la izquierda y derecha. No alterar la vista a la calle.
- **Archivo original:** `services-products-01.Ventanas-nova-a13.webp`

### nova-04 — Nova n.º 4

<img src="originales/nova-04.jpg" width="260" alt="nova-04">

- **Acción:** Ampliar a 4:3 (a los lados, 44 % nuevo)
- **Nota:** Obra sin acabar: hay una bolsa y cajas abajo a la derecha. Ampliar paredes; no inventar acabados.
- **Archivo original:** `services-products-01.Ventanas-nova-a2.webp`

### nova-05 — Nova n.º 5

<img src="originales/nova-05.jpg" width="260" alt="nova-05">

- **Acción:** Ampliar a 4:3 (a los lados, 44 % nuevo)
- **Nota:** Pared con empaste sin pintar. Mantener el acabado tal cual. Original pequeña (967 px).
- **Archivo original:** `services-products-01.Ventanas-nova-a3.webp`

### nova-06 — Nova n.º 6

<img src="originales/nova-06.jpg" width="260" alt="nova-06">

- **Acción:** Ampliar a 4:3 (arriba y abajo, 7 % nuevo)
- **Nota:** Pared con empaste sin pintar. Solo ampliar arriba y abajo.
- **Archivo original:** `services-products-01.Ventanas-nova-a4.webp`

### nova-07 — Nova n.º 7

<img src="originales/nova-07.jpg" width="260" alt="nova-07">

- **Acción:** Ampliar a 4:3 (a los lados, 26 % nuevo)
- **Nota:** Paredes y piso lisos. Fácil.
- **Archivo original:** `services-products-01.Ventanas-nova-a5.webp`

### nova-08 — Nova n.º 8

<img src="originales/nova-08.jpg" width="260" alt="nova-08">

- **Acción:** Ampliar a 4:3 (a los lados, 26 % nuevo)
- **Nota:** Paredes y piso lisos. Fácil.
- **Archivo original:** `services-products-01.Ventanas-nova-a6.webp`

### nova-09 — Nova n.º 9

<img src="originales/nova-09.jpg" width="260" alt="nova-09">

- **Acción:** Ampliar a 4:3 (a los lados, 41 % nuevo)
- **Nota:** Pared lisa y oscura. Cuidar que no aparezcan franjas.
- **Archivo original:** `services-products-01.Ventanas-nova-a8.webp`

### nova-10 — Nova n.º 10

<img src="originales/nova-10.jpg" width="260" alt="nova-10">

- **Acción:** Ampliar a 4:3 (a los lados, 44 % nuevo)
- **Nota:** Techo inclinado y piso en ángulo: respetar la perspectiva.
- **Archivo original:** `services-products-01.Ventanas-nova-a9.webp`

### nova-11 — Nova n.º 11

<img src="originales/nova-11.jpg" width="260" alt="nova-11">

- **Acción:** No modificar
- **Nota:** Baranda de escalera en primer plano: riesgo de deformación.
- **Archivo original:** `services-products-01.Ventanas-nova-a11.webp`

### nova-12 — Nova n.º 12

<img src="originales/nova-12.jpg" width="260" alt="nova-12">

- **Acción:** Ampliar a 4:3 (a los lados, 44 % nuevo)
- **Nota:** Pared lisa con interruptores. No duplicar interruptores.
- **Archivo original:** `services-products-01.Ventanas-nova-a12.webp`

### nova-13 — Nova n.º 13

<img src="originales/nova-13.jpg" width="260" alt="nova-13">

- **Acción:** Usar tal cual
- **Nota:** Ventana alta y pequeña. Solo ampliar paredes.
- **Archivo original:** `services-products-01.Ventanas-nova-a16.webp`

### serie20-01 — Serie 20 n.º 1

<img src="originales/serie20-01.jpg" width="260" alt="serie20-01">

- **Acción:** No modificar
- **Nota:** Parece imagen generada, no foto propia. No tocar hasta que el dueño confirme.
- **Archivo original:** `serie-20.webp`

### serie25-01 — Serie 25 n.º 1

<img src="originales/serie25-01.jpg" width="260" alt="serie25-01">

- **Acción:** Ampliar a 4:3 (a los lados, 44 % nuevo)
- **Nota:** Clóset a la derecha: continuarlo sin inventar puertas. Posible repetida con la n.º 4.
- **Archivo original:** `services-products-01.Ventanas-serie-IMG_0294.webp`

### serie25-02 — Serie 25 n.º 2

<img src="originales/serie25-02.jpg" width="260" alt="serie25-02">

- **Acción:** Ampliar a 4:3 (a los lados, 44 % nuevo)
- **Nota:** Clóset a la derecha y piso de madera.
- **Archivo original:** `services-products-01.Ventanas-serie-IMG_0292.webp`

### serie25-03 — Serie 25 n.º 3

<img src="originales/serie25-03.jpg" width="260" alt="serie25-03">

- **Acción:** Ampliar a 4:3 (arriba y abajo, 25 % nuevo)
- **Nota:** Ya es apaisada (16:9): solo ampliar techo y piso.
- **Archivo original:** `services-products-01.Ventanas-serie-IMG_0799.webp`

### serie25-04 — Serie 25 n.º 4

<img src="originales/serie25-04.jpg" width="260" alt="serie25-04">

- **Acción:** Ampliar a 4:3 (a los lados, 44 % nuevo)
- **Nota:** Clóset a la derecha. Posible repetida con la n.º 1.
- **Archivo original:** `services-products-01.Ventanas-serie-IMG_0294.webp`

### serie25-05 — Serie 25 n.º 5

<img src="originales/serie25-05.jpg" width="260" alt="serie25-05">

- **Acción:** Ampliar a 4:3 (a los lados, 44 % nuevo)
- **Nota:** Hoja abierta: no cambiar su ángulo ni sus herrajes.
- **Archivo original:** `services-products-01.Ventanas-serie-IMG_0300.webp`

### serie25-06 — Serie 25 n.º 6

<img src="originales/serie25-06.jpg" width="260" alt="serie25-06">

- **Acción:** No modificar
- **Nota:** Primer plano del herraje: no ampliar, mostrar tal cual.
- **Archivo original:** `services-products-01.Ventanas-serie-IMG_0304.webp`

### serie25-07 — Serie 25 n.º 7

<img src="originales/serie25-07.jpg" width="260" alt="serie25-07">

- **Acción:** Ampliar a 4:3 (a los lados, 44 % nuevo)
- **Nota:** Hoja proyectante abierta: no cambiar su ángulo.
- **Archivo original:** `services-products-01.Ventanas-serie-IMG_0303.webp`

### serie25-08 — Serie 25 n.º 8

<img src="originales/serie25-08.jpg" width="260" alt="serie25-08">

- **Acción:** Ampliar a 4:3 (a los lados, 44 % nuevo)
- **Nota:** Vidrio opaco y marco: solo ampliar el muro.
- **Archivo original:** `services-products-01.Ventanas-serie-IMG_9209.webp`

### serie35-01 — Serie 35 n.º 1

<img src="originales/serie35-01.jpg" width="260" alt="serie35-01">

- **Acción:** Ampliar a 4:3 (a los lados, 8 % nuevo)
- **Nota:** Muro gris. Fácil.
- **Archivo original:** `services-products-01.Ventanas-serie31-IMG_20211026_110742.webp`

### serie35-02 — Serie 35 n.º 2

<img src="originales/serie35-02.jpg" width="260" alt="serie35-02">

- **Acción:** Ampliar a 4:3 (a los lados, 44 % nuevo)
- **Nota:** Muro gris; no alterar la vista.
- **Archivo original:** `services-products-01.Ventanas-serie31-IMG_20211026_110803.webp`

### serie35-03 — Serie 35 n.º 3

<img src="originales/serie35-03.jpg" width="260" alt="serie35-03">

- **Acción:** Ampliar a 4:3 (a los lados, 44 % nuevo)
- **Nota:** Muro gris; no alterar la vista.
- **Archivo original:** `services-products-01.Ventanas-serie31-IMG_20211026_114159.webp`

### serie62-01 — Serie 62 n.º 1

<img src="originales/serie62-01.jpg" width="260" alt="serie62-01">

- **Acción:** No modificar
- **Nota:** Misma foto que Serie 35 n.º 1. Reemplazar por una foto propia de la Serie 62.
- **Archivo original:** `services-products-01.Ventanas-serie31-IMG_20211026_110742.webp`

### serie3831-01 — Serie 3831 n.º 1

<img src="originales/serie3831-01.jpg" width="260" alt="serie3831-01">

- **Acción:** No modificar
- **Nota:** Parece imagen generada, no foto propia. No tocar hasta que el dueño confirme.
- **Archivo original:** `serie-3831.webp`

