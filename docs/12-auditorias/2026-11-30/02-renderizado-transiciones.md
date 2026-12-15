# 02 · Renderizado, transiciones y rendimiento

Fecha: 30/11/2026 · Commit `ee155878` · Build de producción servido en local (puerto 3100)

## Parte 1: para el dueño y el supervisor

**Semáforo: rojo.** El sitio no salta ni muestra errores, pero en un celular tarda en mostrar lo principal y, con conexión lenta, al tocar un enlace parece que no pasa nada.

### Problemas principales
1. **Al tocar un enlace no hay señal de que está cargando.** En la prueba con red lenta, de Contacto a Presupuesto pasaron 9 segundos con la pantalla igual. El cliente puede creer que falló.
2. **Las fotos de los proyectos son demasiado pesadas.** En la ficha probada, la foto principal tardó 18 segundos en un celular emulado.
3. **Varias páginas tardan más de lo recomendado** (2,5 segundos): inicio 3,9; ficha de servicio 5,0; artículo del blog 5,6; blog 6,5.
4. **Cada página llega cargada de código de estilos repetido dentro del contenido**, hasta dentro del título principal. La hace más pesada y puede ensuciar lo que leen los buscadores.
5. **Algunas animaciones no se detienen nunca**, aunque la persona haya pedido reducir el movimiento en su teléfono.

### Qué está bien
- Las transiciones entre páginas **sí existen y funcionan** en Chrome, pero son suaves y llegan cuando la página ya cargó: no sirven como aviso de carga.
- Casi no hay saltos de contenido (CLS máximo 0,037; se recomienda 0,1 o menos), no aparecieron errores en consola y al volver atrás se conserva la posición.
- Las 7 páginas probadas sin JavaScript traen su contenido. El menú móvil navega correctamente.

### Decisiones del dueño
- ¿Aprueba un indicador de carga visible en todo el sitio (barra superior y respuesta al tocar)? Cambia el diseño.
- ¿Se pueden volver a procesar las fotos de proyectos en tamaños menores?

## Parte 2: para el programador

### Mediciones
Chrome instalado, 360×800, táctil, CPU 4× más lenta, latencia 150 ms, 1,6 Mbps de bajada; 3 corridas, mediana; 9 s de espera tras `load`; Google Analytics y Tag Manager bloqueados; sin caché. Servidor local `serve` (no es Firebase Hosting: compresión y caché difieren). Tiempos en ms, tamaños transferidos en KB. TBT calculado como suma del exceso sobre 50 ms de las tareas largas desde el FCP dentro de la ventana observada; no es comparable uno a uno con Lighthouse.

| Ruta | LCP | FCP | CLS | TBT | JS | Imágenes | Total | Nodos |
|---|---|---|---|---|---|---|---|---|
| `/` | 3868 | 904 | 0 | 1323 | 340 | 180 | 692 | 1190 |
| `/servicios/ventana` | 4984 | 920 | 0,003 | 1308 | 575 | 204 | 936 | 956 |
| `/proyectos/14` | 18332 | 768 | 0 | 945 | 405 | 3231 | 3781 | 587 |
| `/blog` | 6488 | 800 | 0,037 | 1300 | 513 | 614 | 1264 | 799 |
| `/blog/vidrieria-en-la-molina-guia` | 5576 | 772 | 0 | 1000 | 541 | 90 | 786 | 511 |
| `/tienda` | 752 | 752 | 0,006 | 1071 | 539 | 1 | 656 | 529 |
| `/contacto` | 800 | 800 | 0,003 | 1038 | 365 | 1 | 486 | 573 |
| `/presupuesto` | 924 | 924 | 0 | 1533 | 592 | 1 | 720 | 658 |
| `/simulador-ai` | 800 | 800 | 0 | 950 | 353 | 1 | 470 | 533 |
| `/vidrieria/surco` | 1268 | 760 | 0,003 | 908 | 347 | 1 | 463 | 501 |

Detalle en `mediciones-rendimiento.json`. Capturas en `capturas/rend-*.png` (`rend-.png` es el inicio).

**Clic hasta cambio de URL** (una corrida, red más lenta: 400 ms de latencia y unos 400 kbps, CPU 4×, 2 s de espera previa): `/`→servicio 6,8 s; `/contacto`→`/presupuesto` 9,3 s; `/contacto`→`/blog` 8,4 s; `/blog`→artículo 1,0 s. En las dos rutas desde `/contacto`, el primer cambio observado en el DOM llegó a los 9,3 y 8,4 s. En `/`→servicio hubo un cambio a los 264 ms que no identifiqué.

### Lista de revisión

| # | Punto | Estado | Evidencia |
|---|---|---|---|
| 1 | HTML con contenido | Cumple | 7 rutas probadas sin JavaScript con `h1` y texto |
| 2 | Hidratación y consola | Cumple | Sin errores ni advertencias en las 10 rutas (build de producción, que no muestra todos los avisos de desarrollo) |
| 3 | Sin destellos | Parcial | CLS bajo y sin cambios de contenido visibles entre el primer y el último estado. Los textos de encabezado "cambian" porque se retiran los estilos incrustados (REN-03). Parpadeo de tema no probado |
| 4 | Estados de carga | Parcial | Hay esqueletos; quedan animándose tras la carga (REN-05). Error y vacío no probados |
| 5 | Sin pantallas en blanco | No cumple | REN-06 |
| 6 | Imágenes y fuentes | No cumple | REN-02 |
| 7 | Re-renderizados | No verificado | No perfilé React |
| 8 | Respuesta al clic | No cumple | REN-01 |
| 9 | Transición visible | Cumple | `startViewTransition` se invoca y corren `vtFade` y `vtSlide` (200 a 500 ms). En una prueba se abortó por cambio de tamaño del viewport. Solo probado en Chrome |
| 10 | `Link` y enlaces | Cumple | Navegación sin recarga; 36 enlaces internos de 6 rutas sin errores 4xx (comprueba la ruta, no el ancla ni el contenido). Menú móvil: 5 enlaces directos desde 3 rutas y 3 del submenú desde `/contacto` navegan |
| 11 | Scroll y anclas | Parcial | Atrás restaura 2500 px. Las anclas dependen de `AnchorScrollFix` (REN-08) |
| 12 | Estados de botones | No verificado | No se enviaron formularios y no revisé todos los botones en código |
| 13 | Animaciones | No cumple | REN-05 |
| 14 | LCP y CLS | No cumple | LCP supera 2,5 s en 5 de 10 rutas; CLS cumple |
| 15 | Bloqueo del hilo | No cumple | TBT entre 908 y 1533 ms en el laboratorio. INP no medido |
| 16 | Peso inicial | Parcial | REN-07. En el HTML de `/` no encontré Firestore ni Auth en los scripts referenciados |
| 17 | Fluidez y DOM | Parcial | 1190 nodos en `/`. Fluidez al desplazar no medida |

### Hallazgos

| ID | Sev. | Esf. | Problema y evidencia | Corrección propuesta | Cómo comprobarla |
|---|---|---|---|---|---|
| REN-01 | P1 | M | Sin respuesta mientras carga la ruta: no hay `loading.tsx`, `template.tsx` ni `useLinkStatus`. Ver tiempos de clic | Patrón único (abajo) | Respuesta visible en menos de 100 ms con la misma red |
| REN-02 | P1 | M | `shared/utils/imageLoader.ts` solo genera variantes para `cover.webp`, `clients-*` y `renders/`; el resto devuelve el original. `/proyectos/14` transfiere 3,2 MB de imágenes y su LCP (una foto de Storage) es 18,3 s | Variantes 480 y 960 para galerías al subir y migrar las existentes | LCP ≤ 2,5 s e imágenes < 600 KB iniciales |
| REN-03 | P1 | M | No hay registro de estilos de Emotion (sin `useServerInsertedHTML` ni `createCache` en `src`). En `out/index.html`: 168 bloques `<style data-emotion>` en `body`, 163 de 373 KB; `contacto.html` 140 de 189 KB; `servicios/ventana.html` 166 de 291 KB. Hay `<style>` dentro del `h1` de `/` y `/contacto` | Registro de caché de Emotion compatible con export estático | 0 `<style>` dentro de `main`; el texto del `h1` no contiene CSS |
| REN-04 | P1 | M | LCP > 2,5 s en `/`, servicio, blog y artículo. En `/` el elemento es el párrafo del hero (FCP 0,9 s, LCP 3,9 s): revisar las animaciones de entrada como posible causa (no confirmado). En servicio, blog y artículo es una imagen | Mostrar el texto del hero sin retraso; prioridad y tamaño a la imagen principal | Repetir la tabla |
| REN-05 | P2 | S | En `/`, 13 animaciones `bg-position` infinitas activas tras 3 s; siguen con `prefers-reduced-motion: reduce`. Por el nombre parecen esqueletos; no identifiqué los elementos | Retirar el esqueleto cuando no corresponde y respetar movimiento reducido | `document.getAnimations()` sin bucles |
| REN-06 | P2 | M | `/servicios`, `/proyectos`, `/servicios/ver` y `/proyectos/ver` sin parámetro: `main` vacío y redirección a un ancla del inicio. El menú móvil enlaza a `/servicios/ver`. `/blog/ver` redirige a `/blog` | Índices reales, o enlazar directo al ancla | Ningún enlace pasa por una página vacía |
| REN-07 | P2 | M | JavaScript transferido: 575 KB en servicio, 592 en presupuesto, 539 en tienda, frente a 340 en inicio. Hubo peticiones a Firestore en servicio y tienda | Analizar con `ANALYZE=true` y diferir lo que no se use al entrar | Reducción medida por ruta |
| REN-08 | P3 | S | `AnchorScrollFix.tsx` reajusta hasta 8 veces el desplazamiento porque la página sigue creciendo | Reservar alturas y retirar el parche | Las anclas llegan sin reajustes |

### Patrón de carga y transición propuesto (no implementado)
1. Al tocar: estado presionado inmediato en enlaces, tarjetas y botones (`:active`, solo `opacity` y `transform`).
2. Si la navegación supera unos 150 ms: indicador en el propio enlace con `useLinkStatus` y barra fina global.
3. Mantener `PageTransition` (fundido y deslizamiento actuales); no añadir más efectos.
4. Con movimiento reducido: indicador estático y sin deslizamiento.
Antes de elegir `loading.tsx`, verificar su comportamiento con `output: 'export'` en la documentación local.

### Pistas descartadas
- `next.config.mjs` no necesita activar `viewTransition`: la guía local dice que funciona sin configuración y la bandera se retiró en 16.3.0.
- No observé reemplazo ni reordenamiento visible de contenido por la relectura de Firestore (no se probó con datos que difieran del build).

### No verificado
Menú y clics de escritorio, Safari y Firefox, parpadeo de tema, INP, fluidez de scroll, perfil de React, estados de error y producción real.
