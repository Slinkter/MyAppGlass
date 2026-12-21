# Auditoría UX/UI en vivo con Chrome / Playwright (2026-12-21)

Sitio: `http://localhost:3000` (rama `feat/dark-titanium-ux-polish`, tema **Dark Titanium Black** + modo claro).  
Método: auditoría real en **Chrome headless** (`@playwright/test`, `360×800` y `1280×800`, sin enviar formularios).  
Nota: el perfil de Playwright MCP estaba ocupado por otra instancia abierta de Chrome (`mcp-chrome-c8eb901`); la medición se ejecutó en una instancia aislada de Chrome headless para no interferir con la sesión del usuario.

## 1. Resumen ejecutivo

- **Errores de consola / JS:** **`0`** en todas las rutas auditadas.
- **Desborde horizontal:** **`0`** (`360/360` móvil y `1280/1280` escritorio).
- **Imágenes rotas / `alt` faltantes / `h1→h3`:** **`0`** en todas las rutas auditadas.
- **Contraste Dark Titanium Black:** **100 % de textos auditados y bordes de campos en verde** (`border.input = #6B7787` midió **`3.63:1 – 4.24:1`**, WCAG 1.4.11).
- **Galería de `/proyectos/14` en `1280×800`:** hueco de ~170 px **resuelto**. Hero `i:0` (`y=210, h=412, bottom=622`) alinea al píxel con fila 1 (`y=210, h=198, bottom=408`) y fila 2 (`y=424, h=198, bottom=622`).

## 2. Mediciones exactas de `/servicios/ventana` y `/servicios/mampara`

| Ruta · Viewport | Sistema | Antes (card / X / resumen) | Causa | Acción |
| :--- | :--- | :--- | :--- | :--- |
| `/servicios/ventana` · 1280×800 | Nova | `640×480` · `x=262` · `sum=52px` | `thumbs=true(13)` | — |
| `/servicios/ventana` · 1280×800 | Serie 25 | `640×480` · `x=262` · `sum=52px` | `thumbs=true(8)` | — |
| `/servicios/ventana` · 1280×800 | Serie 35 | `640×480` · `x=262` · `sum=78px` | `thumbs=true(3)` + 3 líneas de resumen | `minH="20"` en `summary` |
| **`/servicios/ventana` · 1280×800** | **Serie 62** | `640×480` · **`x=320` (+58 px)** · `sum=52px` | `thumbs=false` → el `Grid` re-centraba sin columna de miniaturas | **`reserveThumbColumn` en `ServicePageLayout` / `ServiceHeroStage`** |
| `/servicios/ventana` · 360×800 | Todas | `360×270` · `x=0` | Exacto en las 4 pestañas | OK |
| `/servicios/mampara` · 1280×800 | Nova / Serie 25 | `640×480` · `x=262` · `sum=52px` | Exacto | OK |

## 3. Hallazgos encontrados y estado

| ID | Severidad | Ruta · Viewport · Tema | Evidencia medida | Tipo | Estado |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **AUD-01** | **alta** | `/servicios/ventana` · 1280×800 · oscuro | Al pasar a **Serie 62** (`thumbs=false`), el card `640×480` saltaba **`+58 px` a la derecha** (`x=262 → x=320`). | Técnico | **Corregido** (`reserveThumbColumn` reserva la columna de `6.5rem` cuando algún sistema del servicio tiene miniaturas) |
| **AUD-02** | **media** | `/servicios/ventana` · 1280×800 | El bloque `summary` saltaba `52px → 78px` en Serie 35, moviendo la ficha técnica. | Técnico | **Corregido** (`minH={{ base: "auto", md: "20" }}` en `ServiceHeroStage.tsx`) |
| **AUD-03** | **media** | `/libro-de-reclamacion` · 360×800 · oscuro | El adorno `S/.` del campo Monto Reclamado seguía con `radius: 0px` y `border: rgb(39,39,42)` por especificidad de `Group attached`. | Técnico | **Corregido y verificado** (contenedor `Flex` con `borderRadius="field"` `12px`, `border.input` `#6B7787` y `_focusWithin`) |
| **AUD-04** | **media** | `/libro-de-reclamacion` · 360×800 | `numeroDocumento` y `montoReclamado` sin `inputMode` para teclado numérico/decimal móvil. | Técnico | **Corregido** (`inputMode="numeric"` para DNI en `PersonalInfoSection.tsx` e `inputMode="decimal"` en `ProductSection.tsx`) |
| **AUD-05** | **baja** | `/contacto` · 360×800 | El botón flotante de menú (`x:288..344, y:728..784`) solapa la esquina inferior derecha del campo `phone` (`x:40..320, y:690..738`) en el scroll inicial (`32×10 px`). | Decisión del dueño | **Sin cambios** (regla vigente P18: *el menú móvil se queda como está*; revisar con el dueño si se oculta con foco en campos) |

## 4. Elementos verificados sin problemas

- `/libro-de-reclamacion`: enlace `Política de Privacidad` = **`213×44 px`**, `dropzone` = **`radius: 12px`, `border: rgb(107,119,135)`**.
- `/contacto`: campo `trackingCode` = **`238×48 px`**, `placeholder: "Ej. GYA-..."`, todos los bordes entre **`3.63:1` y `4.24:1`** en Dark Titanium Black.
- `/blog`: jerarquía `h1 → h2` correcta y sin imágenes sobredimensionadas.
- Capturas guardadas en `.playwright-mcp/` (ignoradas por Git).
