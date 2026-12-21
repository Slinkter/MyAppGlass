---
name: Glass & Aluminum Company S.A.C.
description: Sistema de diseño del sitio corporativo de una vidriería y carpintería de aluminio de Lima. Marca v2: azul marino, coral como único acento y azul hielo, con Lora e Inter; vidrio esmerilado solo sobre fotos.
colors:
  marino: "#0B1F4B"
  marino-hover: "#1A3068"
  marino-active: "#07153A"
  marino-soft: "#3B4A66"
  hielo: "#DCEBF5"
  page: "#FFFFFF"
  line: "#D5E0EA"
  line-strong: "#B6C6D6"
  coral: "#FF5A5F"
  coral-text: "#BA2A31"
  gris-texto: "#5B6573"
  aluminio: "#8A94A0"
  whatsapp: "#15803D"
  whatsapp-hover: "#166534"
  whatsapp-active: "#14532D"
  danger-text: "#B91C1C"
  success-text: "#047857"
  warning-text: "#B45309"
  info-text: "#0369A1"
  dark-page: "#0D0E11"
  dark-section: "#14161A"
  dark-card: "#1C1F24"
  dark-border: "#2B3038"
  dark-input-border: "#6B7787"
typography:
  display:
    fontFamily: "Lora, Georgia, serif"
    fontSize: "3.75rem"
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Lora, Georgia, serif"
    fontSize: "3rem"
    fontWeight: 700
    lineHeight: 1.1
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Lora, Georgia, serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1.2
  body:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Inter, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 700
    letterSpacing: "0.14em"
  code:
    fontFamily: "ui-monospace, Menlo, Consolas, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
rounded:
  card: "16px"
  modal: "24px"
  field: "12px"
  pill: "9999px"
spacing:
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "48px"
  touch: "44px"
components:
  button-primary:
    backgroundColor: "{colors.marino}"
    textColor: "{colors.page}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "44px"
  button-outline:
    backgroundColor: "{colors.page}"
    textColor: "{colors.marino}"
    rounded: "{rounded.pill}"
    padding: "0 24px"
    height: "44px"
  button-whatsapp:
    backgroundColor: "{colors.whatsapp}"
    textColor: "{colors.page}"
    rounded: "{rounded.pill}"
    height: "44px"
  input:
    backgroundColor: "{colors.page}"
    textColor: "{colors.marino}"
    rounded: "{rounded.field}"
    height: "48px"
  card:
    backgroundColor: "{colors.page}"
    textColor: "{colors.marino}"
    rounded: "{rounded.card}"
    padding: "24px"
---

# Design System: Glass & Aluminum Company S.A.C.

> **Marca v2 (decidida el 2026-12-14, ADR 0005).** Aplica `docs/02-marca/MANUAL-DE-MARCA.md` y se valida en `/design-system` y `/marca`. Los hex viven solo en `src/shared/providers/theme/tokens/colors.ts`; los nombres `ink*` son alias de marino hasta migrar. Las páginas públicas siguen congeladas hasta que el dueño apruebe el sistema y cada lote.

## Overview

**Creative North Star: "El Plano de Obra"**

El sitio se lee como un plano de carpintería bien dibujado: fondo blanco, trazo marino, títulos serif y medidas claras. Una constructora que revisa capacidad, series y obras encuentra orden y precisión; una familia que pide un presupuesto desde el móvil encuentra el mismo orden con un tono amable. El vidrio, la materia del negocio, aparece donde tiene sentido: como una leyenda esmerilada sobre una foto de obra o como la barra de navegación.

La densidad es de mucho aire: pocas tarjetas por pantalla, un ritmo vertical constante y una acción principal por sección. La calidez viene de las esquinas amplias, del serif y de los botones en minúsculas, no de colores extra. El azul marino es el color protagonista.

**Key Characteristics:**
- Fondo blanco, texto y botones en azul marino; azul hielo para fondos de tabla, tarjetas y recuadros.
- Lora 700 para títulos, Inter para todo lo demás.
- Superficies planas con borde fino; vidrio esmerilado solo sobre fotos y en la barra de navegación.
- Esquinas amplias (16 px en tarjetas, píldora en botones) y objetivos táctiles de 44 px.
- Modo claro y oscuro con la misma jerarquía.

## Colors

Paleta: marino, blanco, azul hielo y grises fríos para líneas. Los colores de estado solo aparecen en mensajes.

### Primary
- **Marino** (#0B1F4B): texto principal, botón primario, títulos, cabeceras, íconos de acción. Contraste 16:1 sobre blanco. En modo oscuro se invierte a blanco. Token `marino`; `ink` es su alias.
- **Azul hielo** (#DCEBF5): fondos de tabla, tarjetas y recuadros. Token `hielo`.

### Acento
- **Coral de Marca** (#FF5A5F): el único acento. Se usa en el logo, en una palabra de un título grande y en la palabra "PRESUPUESTO" del documento impreso. Sobre blanco alcanza 3,0:1: solo para texto grande. Para escribir en rojo sobre blanco se usa `coral-text` (#BA2A31, 6,1:1).
- **Verde WhatsApp accesible** (#15803D): únicamente el botón y los accesos a WhatsApp (blanco sobre este verde, 5:1). El verde de marca de WhatsApp (#25D366) no se usa porque no pasa contraste.

### Neutral
- **Blanco de Página** (#FFFFFF): fondo de página y de tarjetas. El "blanco hielo" #F7F9FB del manual como fondo de página está pendiente de aprobar.
- **Gris texto** (#5B6573, 5,9:1): texto secundario y etiquetas. **Marino suave** (#3B4A66) para texto intermedio.
- **Gris aluminio** (#8A94A0, 3,1:1): bordes e íconos; nunca texto.
- **Línea** (#D5E0EA): separadores y bordes de tarjeta.
- **Línea firme** (#B6C6D6): bordes con más presencia (campos en hover).
- **Modo Oscuro — Titanio Oscuro (Aluminio Anodizado):** fondo `#0D0E11` (`titanio.950`), sección `#14161A` (`titanio.900`), tarjeta `#1C1F24` (`titanio.800`), borde hairline `#2B3038` (`titanio.border`), borde fuerte `#4A5260` (`titanio.borderStrong`), borde de campos `#6B7787` (`titanio.borderInput`, 3,63:1 sobre `#1C1F24`, WCAG 1.4.11), texto principal `#F3F5F7` (`titanio.text`, 15,1–17,7:1) y secundario `#9BA3B0` (`titanio.textMuted`, 6,5–7,6:1).

### Named Rules
**The One Coral Rule.** El coral `#FF5A5F` es el único acento. Aparece como máximo una vez por bloque: el logo, una palabra de un título grande o la palabra "PRESUPUESTO". Si aparece dos veces, una sobra.
**The Large-Text Coral Rule.** El coral solo va en texto grande: 24 px o más en peso 700, o 19 px o más en peso 700. Nunca en texto corrido, etiquetas, botones ni íconos. Sobre blanco alcanza 3,0:1; para texto pequeño en rojo se usa `coral-text`.
**The Marino Rule.** El marino reemplaza al negro como color de texto, de botón primario y de cabecera. Ya no hay negro de marca (#111111).

## Typography

**Display Font:** Lora (con Georgia, serif)
**Body Font:** Inter (con system-ui, sans-serif)
**Label/Mono Font:** Inter para etiquetas; fuente monoespaciada del sistema solo para códigos (GYA-AAAA-XXXX) e identificadores técnicos del panel admin (slugs y rutas de URL).

**Character:** serif con peso para los títulos y sans neutra para el trabajo. La combinación recuerda a una ficha técnica bien editada.

### Hierarchy
- **Display** (700, 30/36/48/60 px según ancho, 1.08): solo el título principal de la página de inicio.
- **Headline** (700, 30/36/48 px, 1.1, -0.02em): título de cada sección (Servicios, Proyectos, Clientes).
- **Title** (700, 1.5rem, 1.2): títulos de tarjetas y de bloques.
- **Body** (400, 1rem, 1.625): párrafos; líneas de hasta 65 a 75 caracteres.
- **Label** (700, 0.75rem, 0.14em, mayúsculas): etiqueta pequeña sobre un título. Nunca como único texto de un estado.

### Named Rules
**The Seven-Hundred Rule.** Lora se usa solo en 700 e Inter en 400 a 700. El peso 900 (`black`) no está cargado y no se usa.
**The Tabular Money Rule.** Montos y medidas con cifras tabulares y la unidad siempre visible (mm, m², S/).

## Layout

Mobile-first: la mayor parte del tráfico llega desde WhatsApp en un móvil de 360 px. Se diseña en 360, 768 y 1280 px.

- **Contenedor:** tres anchos de página únicos: estrecho (4xl, 896 px), estándar (6xl, 1152 px) y amplio (7xl, 1280 px).
- **Gutter:** 24 px en móvil, 56 px desde `md`.
- **Ritmo vertical:** 64 px entre secciones en móvil, 96 px en escritorio.
- **Grillas:** 1 columna, 2 desde `sm` y 3 desde `lg` para tarjetas; 4 en escritorio para listas de beneficios.
- **Objetivos táctiles:** mínimo 44 px de alto y ancho.

## Elevation & Depth

Plano por defecto: las superficies son blancas, con borde fino de línea. La profundidad se expresa con el borde y el espacio, no con sombras.

El vidrio esmerilado se usa en dos sitios: la leyenda sobre fotos de las tarjetas y la barra de navegación. Con transparencia reducida o contraste alto, pasa a fondo sólido.

### Shadow Vocabulary
- **Navegación** (`box-shadow: 0 8px 32px rgba(0,0,0,0.08)`): barra de escritorio flotante.
- **Elevación suave** (`box-shadow: 0 8px 32px rgba(0,0,0,0.12)`): menús y paneles abiertos.
- **Modal** (`box-shadow: 0 20px 50px rgba(0,0,0,0.3)`): solo diálogos.

### Named Rules
**The Flat-By-Default Rule.** Una tarjeta en reposo no tiene sombra. La elevación aparece como respuesta al cursor o al foco, nunca como decoración.
**The Glass-On-Photo Rule.** El vidrio nunca cubre texto sobre fondo blanco; solo aparece sobre una foto o en la barra que flota.

## Shapes

Lenguaje cálido y redondeado: tarjetas con esquinas amplias (16 px), modales de 24 px, campos de 12 px y botones en píldora. No hay esquinas vivas salvo en tablas. Los bordes son de 1 px; el foco usa un anillo de 2 px con 2 px de separación.

## Components

### Buttons
- **Shape:** píldora completa (9999 px), alto mínimo 44 px.
- **Primary:** fondo marino, texto blanco, en minúsculas, peso 600. En modo oscuro invierte colores. Al pasar el cursor pasa a `marino-hover` (#1A3068); al presionar se escala a 0,98.
- **Outline:** borde de 1,5 px en marino, fondo transparente. Hover con un velo oscuro de 4 %.
- **WhatsApp:** fondo verde accesible; es la acción principal en móvil.
- **Ghost:** solo texto, para acciones terciarias.
- **Pill (píldora seleccionable):** 44 px, esquina de 12 px, sin borde en reposo; seleccionada (`aria-pressed` o `aria-current`) lleva superficie sólida y borde marino. Es la de la barra inferior del patrón B. Sin desenfoque propio.
- **Nota:** las únicas variantes son `primary`, `outline`, `ghost` y `whatsapp`. Las antiguas en mayúsculas (`aura`, `navy`, `studio`, `brand`) ya no existen en el tema.

### Chips and badges
- **Style:** píldora de 28 px de alto, texto de 12 px en peso 600, fondo suave del color de estado.
- **State:** solo informativos; no se usan como botones.
- **Variantes del tema:** `chip`, `chipInk`, `chipSuccess`, `chipWarning`, `chipDanger` y `chipInfo`. Las variantes `studio*` y las anteriores (`neutral`, `ink`, `success`…) siguen en el tema hasta migrar el sitio.

### Cards / Containers
- **Corner Style:** 16 px.
- **Background:** blanco con borde línea.
- **Shadow Strategy:** ninguna en reposo (ver Elevación).
- **Variante del tema:** `flat` (16 px, borde línea, sin sombra, título en Lora 700).
- **Internal Padding:** 16 px en móvil, 24 px desde `md`.
- **Tarjeta con foto (servicio, proyecto):** la imagen llena la tarjeta; el título y la acción van en una leyenda de vidrio claro (90 % blanco, desenfoque 24 px) con texto marino. Alto 260, 280 y 310 px por ancho.

### Inputs / Fields
- **Style:** fondo blanco, borde 1 px línea, esquina 12 px, 48 px de alto.
- **Focus:** borde en el color del anillo de foco y anillo de 2 px.
- **Variante del tema:** `field`, con un solo anillo de foco y anillo también en estado inválido.
- **Error / Disabled:** borde y mensaje en rojo de estado accesible (#B91C1C); el estado deshabilitado reduce la opacidad a 50 %.

### Navigation
- **Escritorio:** píldora flotante de vidrio, items de 44 px, pastilla marino en el item activo y `aria-current="page"`.
- **Móvil:** barra superior fija de 60 px con logo, botón de WhatsApp y menú; la hoja del menú cubre la pantalla en tres zonas (cabecera, lista con scroll y pie con acción de WhatsApp).
- **Items principales (decisión del dueño, 2026-11-09):** solo Inicio, Servicios, Proyectos y Ubicación. Contacto, Mi cuenta y las páginas legales se registran en los sitelinks del footer (Explorar, Servicios, Herramientas y Corporativo).

### Patrón B: escenario, tarjeta de vidrio y barra de píldoras
Referencia aprobada: el prototipo de ubicación inmersiva («Lente de Cristal y Aluminio»). Un escenario con foto a pantalla completa (esquina de 24 px), una tarjeta de vidrio flotante arriba a la izquierda (esquina de 16 px) con estado, título en Lora, una línea de texto y dos botones (uno principal marino y uno en contorno), y una barra inferior de vidrio con píldoras. Monocromo: el coral solo en una palabra del título. Un solo vidrio por zona. Se aplica al hero de inicio y a las landings de servicio, proyecto y distrito. Primitivas en `apps/web/src/screens/DesignSystem/components/PatternB.tsx`.

### Foto con leyenda de vidrio (componente propio)
Marco de foto con proporción fija, cobertura total y leyenda flotante de vidrio con el nombre del proyecto o servicio. Es la marca visual del sitio: la materia prima del negocio sobre la obra terminada.

## Do's and Don'ts

### Do:
- **Do** usar fondo blanco, texto marino y Lora 700 para los títulos.
- **Do** reservar el coral #FF5A5F para una palabra destacada en un título grande, una vez por bloque.
- **Do** mantener objetivos táctiles de 44 px y foco visible en todo elemento interactivo.
- **Do** mostrar unidades (mm, m², S/) junto a cada medida y monto.
- **Do** respetar `prefers-reduced-motion` y `prefers-reduced-transparency`.
- **Do** tomar los datos de la empresa de `companyData`.

### Don't:
- **Don't** usar el negro #111111 como color de marca ni el papel cálido #F7F6F3 como fondo.
- **Don't** usar #D62828 ni #FF5A5A: el único coral es #FF5A5F.
- **Don't** usar el coral en texto pequeño, etiquetas, botones o íconos.
- **Don't** usar degradados, emojis ni sombras fuertes.
- **Don't** poner vidrio sobre fondo blanco ni apilar capas de vidrio.
- **Don't** usar Lora en 900 ni tamaños de texto de 10 px.
- **Don't** mostrar proveedores ni usar fotos o planos de proveedores.
- **Don't** escribir valores de color, píxeles o sombras sueltos en componentes: se usan los tokens del tema.

## Deriva conocida (código frente a este documento)

Lo que el código todavía no cumple. Las variantes `pill`, `field` y `flat` existen en el tema pero solo se usan en `/design-system`; `chip*` ya se usa en contacto, blog admin y el generador de imágenes. El resto pasa a los componentes reales cuando el dueño apruebe el lote.
- **Nombres de token:** `border.warm` y `border.warmStrong` conservan ese nombre (57 usos en 19 archivos, incluido el tema); falta renombrarlos a `line` y `line-strong`.
- **Variantes antiguas:** `Badge` conserva 19 variantes (solo `studio*` y `chip*` cumplen la pastilla de 28 px); `Card` `studio` usa radio `3xl`; el botón `xs` mide 44 px igual que `sm`.
- **Hover a mano:** quedan 57 `_hover={{` en 43 archivos (medido el 2026-12-19, tras crear la variante `danger` de `Button` y usarla en `ConfirmDialog` y `AlbumGalleryUploader`). El dueño los aceptó como excepciones el 2026-12-19: hover de borde o elevación en tarjetas, filas `tr`, galería y campos con error; `FeaturesEditor` conserva su hover a `status.dangerText` porque un botón fantasma con texto rojo no encaja en `danger` (fondo sólido).
- **`px` literales:** en los prototipos de `DesignSystemUbicacion` (16 archivos, medido el 2026-12-19).
- **Colores crudos de paleta:** `purple.*` y `blue.*` en seis archivos (Login, simulador, tabla de proyectos del admin y `shared/ui/toaster`; medido el 2026-12-19).
- **`colorPalette` a mano:** en `WebRequestsPanel` y `shared/ui/colorMode.tsx`.
- **Tarjetas:** `ClientCard` no tiene destino (no es enlace).
- **Auditoría automática:** `scripts/audit-design-system.mjs` y `scripts/audit-landing.mjs` no se han corrido (falta `npx playwright install`).
