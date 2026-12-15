# 03 · Design system, tipografía, espaciado y alineación

Fecha: 30/11/2026 · Commit `ee155878`

## Parte 1: para el dueño y el supervisor

**Semáforo: ámbar (parcial).** El sistema de diseño sí existe y se aplica en buena parte del sitio: colores, tipografías y botones principales son consistentes. Falla sobre todo en el modo oscuro y en detalles que se repiten con variantes propias.

### Problemas principales
1. **En modo oscuro, parte de la página de servicio no se puede leer:** el nombre del sistema y su descripción quedan casi blancos sobre blanco (`capturas/ds-servicio-oscuro.png`).
2. **Hay 24 referencias a colores que no existen en el sistema**, en 14 archivos. Donde ocurre, el color puede no aplicarse.
3. **Esquinas, anchos y efectos al pasar el cursor se definen pieza por pieza**, lo que produce pequeñas diferencias entre secciones.
4. **Algunos controles se construyen aparte** en lugar de usar los componentes comunes.
5. **La guía y el sitio no coinciden en tipografía:** el título principal en computadora es más grande que el máximo de la guía.

### Qué está bien
- No encontré colores retirados, degradados fuera de las páginas de prueba, emojis ni la altura de pantalla problemática (`100vh`).
- La revisión de la landing no halló filas incompletas, y el espacio entre secciones es uniforme (64 px en celular, 96 en computadora).
- La página de referencia del diseño no dio errores en 42 combinaciones revisadas.

### Decisiones del dueño
- ¿El modo oscuro se corrige o se retira? Hoy el sitio inicia en claro y hay un botón para cambiarlo.
- ¿El título del inicio se ajusta a la guía (60 px) o se actualiza la guía (72 px)?

## Parte 2: para el programador

### Lista de revisión

| # | Punto | Estado | Evidencia |
|---|---|---|---|
| 1 | Coherencia guía, tokens y páginas | Parcial | DS-05. No comparé `MANUAL-DE-MARCA.md` sección por sección |
| 2 | Color | Parcial | Colores retirados, emojis y `100vh`: 0 líneas. Degradados: solo 3 en laboratorios. DS-02, DS-06. No verifiqué el tamaño de cada uso del coral (5 líneas públicas) |
| 3 | Tipografía | Parcial | DS-05. Tamaños calculados en móvil: entre 12 y 36 px; en escritorio hasta 72. La landing usa 6 o 7 tamaños. No medí interlineado ni longitud de línea |
| 4 | Espaciado | Cumple (landing) | `landing.json`: un solo valor entre secciones por ancho. Otras rutas no medidas |
| 5 | Alineación y rejilla | Parcial | 0 filas huérfanas en la landing. Anchos: DS-04 |
| 6 | Formas y elevación | No cumple | DS-04 |
| 7 | Iconos | No verificado | `lucide-react` es la librería predominante; no comparé tamaños |
| 8 | Primitivas y `variant` | Parcial | DS-03, DS-06. `colorPalette`: solo 2 líneas en `shared/ui/color-mode.tsx` y 2 en admin |
| 9 | Variantes por función | Parcial | Botones en código público: `outline` 34, `primary` 32, `ghost` 20, `whatsapp` 7, `solid` 1, `subtle` 1 |
| 10 | Estados completos | No verificado | No provoqué hover, foco, carga ni error de cada componente |
| 11 | `/design-system` igual a producción | No verificado | No comparé componente por componente |
| 12 | Claro y oscuro | No cumple | DS-01 |
| 13 | Puntos de quiebre | Parcial | `useFilterableList.ts:74` usa 767 px y `useIsMobile.ts:32` 768 px (los dos incluyen o excluyen el borde de forma distinta) |
| 14 | Controles automáticos | No cumple | DS-07 |

### Hallazgos

| ID | Sev. | Esf. | Problema y evidencia | Corrección propuesta | Cómo comprobarla |
|---|---|---|---|---|---|
| DS-01 | P1 | S | `/servicios/ventana` en oscuro a 360 px: la tarjeta del escenario queda blanca y su texto usa el color claro. El recorrido midió 12 textos de baja relación en `/servicios/ventana` y en `/servicios/mampara` (hasta 1,00:1; el cálculo puede incluir falsos positivos, la captura confirma título y descripción). Componente: `features/services/components/ServiceHeroStage.tsx` y `shared/constants/glass` (causa por confirmar) | Usar tokens semánticos de superficie y texto en esa tarjeta | Contraste AA en claro y oscuro |
| DS-02 | P2 | S | 24 variables `--chakra-colors-*` inexistentes en 14 archivos (`design-system.json`, `staticInventory.invalidCssVars`). Públicos: `LocationMap`, `ImmersiveLocationMap`, `ProjectCarousel` (`bg.surface`), `PresupuestoWizardScreen` (`brand-primary`), `ChatAssistant`, `PhotoSimulationCard` (`border-strong`), `shared/constants/layout.ts`, tema y `field.recipe.ts` (`ring-primary`) | Reemplazar por tokens existentes y fallar el lint ante uno inválido | 0 en el script |
| DS-03 | P2 | M | Controles propios en código público: 10 `<chakra.button`, 3 `<button`, 7 `<input`, 5 `as="button"` (conteo textual; puede haber usos legítimos). Hay 13 importaciones de `Input` directo desde Chakra; `shared/ui` no tiene primitiva de `Input` | Crear o adoptar primitivas faltantes | Los controles salen de `shared/ui` |
| DS-04 | P2 | M | Radios en código público: `full` 82, `xl` 50, `2xl` 27, `card` 23, `md` 22, `lg` 15, `3xl` 11, `modal` 2; la guía define tarjeta, modal, campo y píldora. Anchos: además de `pageNarrow` y `pageWide` aparecen `2xl`, `3xl`, `xl`, `lg`, `7xl`, `1440px`, `560px`, `540px` (varios son anchos de texto o diálogo legítimos) | Usar los alias del vocabulario | Radios fuera del vocabulario justificados |
| DS-05 | P3 | S | `DESIGN.md` fija el título principal en 30/36/48/60 px; a 1280 px el inicio usa 72. Dice "Lora solo en 700" y en el navegador se calculan textos en Lora 600 | Alinear código o guía | Estilos calculados coinciden |
| DS-06 | P2 | M | Código público: 37 líneas con `_hover={{` (más 17 en admin) y 47 con colores crudos de paleta (`blue.400`, `gray.200`, etc.), concentradas en `ContactFormSection.tsx` (8) y `MathCaptchaField.tsx` (7). La "Deriva conocida" menciona cinco archivos y está desactualizada | Pasar a `variant` y tokens semánticos | Búsquedas en 0 o justificadas |
| DS-07 | P2 | M | El lint no controla reglas de diseño. `audit-design-system.mjs` revisa solo `/design-system` y 7 de sus 10 pestañas (omite `status`, `media`, `mobile-ux`). Ambos scripts piden el Chromium de Playwright, que no está instalado | Completar pestañas, usar Chrome o instalar con permiso, y añadirlo al CI | Corre sin copias temporales |

### Cifras brutas y depuradas (`apps/web/src`, sin comentarios)

| Patrón | Público | Admin | Laboratorios | Tema | SVG, impresión y mapa |
|---|---|---|---|---|---|
| hex (líneas) | 3 | 0 | 94 | 36 | 190 |
| `rgb`/`rgba` | 0 | 0 | 31 | 42 | 9 |
| `px` en cadenas | 328 | 183 | 422 | 49 | 36 |

Al excluir valores de 1 a 3 px y las líneas de `sizes` o media queries, quedan 131 líneas en 53 archivos de un conjunto público algo más estricto (sin proveedores). Mayores: `ProjectAlbumGrid.tsx` (10), `Gallery.tsx` (9), `ProjectCarousel.tsx` (8). La clasificación por zona se basa en la ruta del archivo.

**Pista corregida:** los hex casi no son un problema del sitio público (3 líneas, en `layout.tsx` y `LogoIcon.tsx`).

### Scripts
- `design-system.json`: 7 pestañas × 3 anchos × 2 temas. Un fallo de contraste por pestaña y tema (muestra `#FF5A5F` con texto blanco, 3,05:1) y hasta 4 objetivos de 76 a 107 × 43 px (navegación). 0 desbordes y saltos de encabezado.
- `landing.json`: a 360 px, 17,8 pantallas de alto, 3 llamadas a la acción primarias y hasta 12,5 pantallas sin ninguna; 1 salto de encabezado.
- Los corrí con copias temporales que cambian solo el navegador a Chrome instalado. La revisión previa decía que faltaban 8 archivos objetivo; en esta ejecución el inventario no listó ninguno inexistente.

### No verificado
Porcentaje de adopción por página (no definí una métrica fiable y no doy una cifra), tabla completa de duplicados, estados interactivos, iconos, interlineado, comparación con el manual de marca y modo oscuro en escritorio.
