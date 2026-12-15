# 04 · Móvil a 360 px, experiencia de uso y accesibilidad

Fecha: 30/11/2026 · Commit `ee155878` · Chrome, 360×800 táctil, build local

## Parte 1: para el dueño y el supervisor

**Semáforo: rojo (parcial).** La página **sí se adapta** a un celular de 360 px: no se desborda y el menú funciona. El problema está en el camino para cotizar y contactar.

### Problemas principales
1. **En Contacto casi no se ve dónde escribir la respuesta de seguridad:** el espacio útil mide 34 píxeles. Es obligatorio para enviar el formulario.
2. **En el primer pantallazo del inicio, de la ficha de servicio y de la ficha de proyecto no encontré un botón para cotizar o contactar.** El inicio mide unas 17 pantallas, con tramos de hasta 12 sin una invitación a cotizar.
3. **En el cotizador, la aceptación de datos personales ya viene marcada.** El cliente no la acepta con una acción suya; conviene que un asesor legal lo revise.
4. **El botón del menú tapa texto** en la esquina inferior derecha.
5. **El cotizador pide nombre y celular antes de mostrar el formulario de la ventana.** Puede hacer que el cliente abandone.

### Qué está bien
- 18 rutas sin desplazamiento horizontal, también al 200 % de ampliación en las 4 probadas.
- El menú abre, navega y se cierra de todas las formas probadas, con buen manejo del teclado.
- El cotizador calcula en pantalla sin pedir cuenta y no encontré imágenes sin descripción alternativa.

### Decisiones del dueño
- ¿Se pide el nombre y el celular después de mostrar el precio?
- ¿Qué botón debe verse primero en celular: WhatsApp, llamar o cotizar?
- En el cotizador se muestran «Importe», «IGV», «Precio de lista» y «Total en efectivo o QR». ¿Es la presentación de precios que desea? `PRODUCT.md` debe coincidir.

## Parte 2: para el programador

### Lista de revisión

| # | Punto | Estado | Evidencia |
|---|---|---|---|
| 1 | Sin scroll horizontal | Cumple | 0 px en 18 rutas a 360; 0 con el menú abierto en `/contacto`; 0 en 6 rutas a 390 |
| 2 | Nada tapado o cortado | No cumple | UX-01, UX-04 |
| 3 | Táctiles 44×44 | Parcial | UX-07 |
| 4 | Legibilidad y teclado | Parcial | Sin texto bajo 12 px; en móvil 1 campo bajo 16 px (`/simulador-ai`). UX-08 |
| 5 | Menú | Cumple | X, fondo, Escape y Atrás cierran sin cambiar de ruta; el foco entra, no escapa en 14 tabulaciones y vuelve al botón. Enlaces: ver informe 02 |
| 6 | Primer pantallazo | No cumple | UX-02 |
| 7 | Longitud y llamadas | No cumple | `landing.json`: 17,8 pantallas y máximo 12,46 sin llamada primaria |
| 8 | Recorridos | Parcial | Solo se llegó a agregar una línea al cotizador. No se previsualizó, no se envió nada y la tienda se vio con el carrito vacío |
| 9 | Orientación y enlaces | Parcial | 36 enlaces internos sin 4xx. `/servicios` y `/proyectos` no tienen índice (REN-06) |
| 10 | Formularios | Parcial | No se provocaron errores de validación ni se probó la pérdida de datos. UX-05 |
| 11 | Estados vacíos y 404 | Parcial | El 404 ofrece inicio, servicios y contacto; carrito vacío con salida |
| 12 | Contraste | No cumple | DS-01; en claro, 1 texto bajo en `/simulador-ai` (1,74:1, sin confirmar visualmente) |
| 13 | Teclado | Parcial | Menú y primeros 10 elementos de `/contacto` con indicador de foco detectado por estilo calculado. Otras rutas no |
| 14 | `h1`, encabezados, salto | Parcial | UX-09. Enlace de salto y un `main` presentes en las rutas muestreadas |
| 15 | Nombres y `alt` | Parcial | 0 imágenes sin atributo `alt` y 0 botones o enlaces visibles sin nombre. No evalué la calidad de cada `alt`; UX-06 |
| 16 | Movimiento y zoom | Parcial | Zoom (emulado con 640×400) sin desborde. Movimiento: REN-05 |

### Hallazgos

| ID | Sev. | Esf. | Problema y evidencia | Corrección propuesta | Cómo comprobarla |
|---|---|---|---|---|---|
| UX-01 | P1 | S | `/contacto` a 360: el campo de la operación matemática tiene 34 px de ancho interior y el texto «Tu respuesta» sale cortado (`capturas/ux-contacto-360.png`). Componente: `shared/components/MathCaptchaField.tsx` (cerca de la línea 110) | Apilar pregunta y campo en móvil | Campo ≥ 120 px a 360 |
| UX-02 | P1 | M | En el primer 360×800 de `/`, `/servicios/ventana` y `/proyectos/14` el script no halló enlaces ni botones de cotizar, WhatsApp, llamar o contactar en `main`. `capturas/rend-.png`. `/vidrieria/surco` sí lo tiene. Requiere aprobación de diseño | Llamada principal visible en el primer pantallazo | Visible sin desplazar |
| UX-03 | P1 | S | `screens/Presupuesto/PresupuestoWizardScreen.tsx:54`: `useState(true)` para la aceptación de la Ley 29733; en el navegador la casilla aparece marcada | Iniciar desmarcada; validar con asesoría legal | `checked === false` al entrar |
| UX-04 | P2 | S | El botón flotante tapa texto (`capturas/rend-presupuesto.png`: ayuda del campo «Alto») | Reservar espacio u ocultar al bajar | No cubre contenido |
| UX-05 | P2 | M | El cotizador muestra primero el bloque de datos del cliente. No comprobé en qué paso los exige | Pedirlos al final | Cotizar sin datos previos |
| UX-06 | P2 | S | Campos sin etiqueta asociada: 2 en `/presupuesto` (nombre y celular, con texto visible no vinculado) y 2 en cada ficha de servicio probada (ancho y alto) | Asociar con `Field` o `htmlFor` | 0 campos sin nombre accesible |
| UX-07 | P3 | S | Menores de 44 px a 360: migas del artículo (21 a 24 px de alto), casilla de `/presupuesto` (20×20 medida; revisar si la etiqueta amplía el área) y campo del captcha del libro (40 px de ancho). A 1280 la navegación mide 43 px | Ampliar áreas | 0 menores |
| UX-08 | P2 | S | Sin `autocomplete` en nombre y celular de `/presupuesto` ni en los datos del libro de reclamaciones | Añadir `autocomplete` e `inputMode` | Autocompletado funciona |
| UX-09 | P3 | S | Sin `h1` en `/auth`, `/mi-cuenta` y 404; saltos de encabezado en `/` y `/blog` | Corregir jerarquía | 1 `h1`, sin saltos |
| UX-10 | P2 | S | `features/contacto/components/TrackingSection.tsx:86` muestra «Ej. resend-id-... o código oficial», un término técnico, y sale cortado | Ejemplo con el formato real que recibe el cliente | Texto claro y completo |

### Matriz a 360×800
Las 18 rutas: `/`, `/servicios/ventana`, `/servicios/mampara`, `/proyectos/14`, `/blog`, un artículo, `/tienda`, `/tienda/checkout`, `/contacto`, `/presupuesto`, `/simulador-ai`, `/vidrieria/surco`, `/libro-de-reclamacion`, `/cuentas-bancarias`, `/politicas-empresa`, `/auth`, `/mi-cuenta`, 404.

| Criterio | Resultado |
|---|---|
| Desborde horizontal | 0 en las 18 |
| `alt` ausente / controles sin nombre | 0 / 0 en las 18 |
| Táctiles pequeños | Artículo (3), `/presupuesto` (1), libro (1); resto 0 |
| Campos sin etiqueta | `/presupuesto` (2), servicios (2 cada uno) |
| Sin `h1` | `/auth`, `/mi-cuenta`, 404 |

El criterio de táctiles excluye enlaces en línea dentro de párrafos y listas.

### Hallazgos del prompt anterior (`docs/99-archivo/gemini`)
| # | Hallazgo | Hoy |
|---|---|---|
| 1 | El menú no navega | Resuelto |
| 2 | Inicio sin botón de acción | **Sigue** (UX-02) |
| 3 | `/ver` da 404 | Resuelto el 404; siguen sin índices |
| 4 | El cotizador exige cuenta | Resuelto |
| 5 | «fabricacion» y mensaje con «....» | Resuelto en el inicio y en los enlaces leídos; «Fabricamos» aparece en distritos (informe 05) |
| 6 | Desborde en cuentas | Resuelto |
| 7 | Imágenes sin `alt` | Resuelto el atributo |
| 8 | Botón flotante tapa texto | **Sigue** (UX-04) |
| 9 | Círculo negro en Clientes | No verificado |
| 10 | Táctiles en contacto | Resuelto según la medición |

### No verificado
`/admin` y la zona privada de `/mi-cuenta` (requieren sesión), envío de formularios y sus errores, lector de pantalla, iPhone y Safari, zonas seguras en un equipo real, teclado en todas las rutas y artículos o fichas fuera de la muestra. Esta revisión no equivale a una certificación WCAG.
