# Encargo para el agente (Antigravity CLI + Nano Banana)

Objetivo: de cada foto de obra, obtener una versión para escritorio (4:3) y otra para celular (4:5 vertical), rellenando solo lo que falta, en WebP liviano.

Autorización: el dueño permite enviar estas fotos a Nano Banana. Si se ve una persona, placa o documento legible, omitir esa foto y avisar.

## Pasos

1. Desde la raíz del repositorio: `node scripts/retoque-fotos.mjs lienzos`. Crea en `lienzos/` cada foto centrada sobre un lienzo gris del formato final.
2. Por cada archivo de `lienzos/`, editarlo con Nano Banana usando el pedido de abajo más la «Nota» de esa foto en `README.md`. Guardar el resultado en `retocadas/` **con el mismo nombre** (`nova-03-desktop.png`).
3. Ejecutar `node scripts/retoque-fotos.mjs final`. Pega la foto original encima del resultado, valida y genera `optimizadas/*.webp`.
4. Repetir solo las `RECHAZADA`, máximo 3 intentos por archivo.
5. Revisar a la vista cada WebP y descartar las que tengan costura visible, objetos inventados o paredes y piso que no continúen la perspectiva.
6. Entregar una tabla: archivo, resultado, peso y motivo.

Empezar con una prueba de 3 fotos (`nova-03`, `nova-07`, `serie25-03`) y esperar la aprobación del dueño antes de hacer el resto.

## Pedido para Nano Banana

```text
Esta imagen es una fotografía real de una ventana instalada, centrada sobre un lienzo.
Rellena ÚNICAMENTE las zonas de gris liso de los bordes (outpainting).
- Continúa la pared, el techo, el piso y los muebles que ya estén cortados por el borde,
  con la misma textura, color, perspectiva, iluminación y grano.
- No toques la fotografía central: no la muevas, escales, recortes ni redibujes.
- No agregues ventanas, puertas, muebles, plantas, personas, textos ni logotipos.
- Mantén exactamente el mismo tamaño y proporción de la imagen recibida.
- El resultado debe parecer una sola foto tomada con un lente más ancho, sin borde visible.
```

## Prohibido

Modificar o borrar `originales/`, subir a Firebase, publicar, hacer commit o editar código del sitio.
