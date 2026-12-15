# Auditoría del design system (marca v2)

Estado: vigente · Fecha: 2026-12-15 · Fuentes: `docs/02-marca/MANUAL-DE-MARCA.md`, `apps/web/src/shared/providers/theme/`, grep de hex y cálculo de contraste WCAG 2.x.

## 1. Token anterior frente al nuevo

| Rol | Antes (v1.0) | Ahora (v2) | Token |
|---|---|---|---|
| Texto y botón primario | negro `#111111` | marino `#0B1F4B` | `brand.ink` (alias de `brand.marino`) |
| Texto de cuerpo | `#4A4A4A` | `#3B4A66` | `brand.inkSoft` |
| Acento | coral `#FF5A5F` | coral `#FF5A5F` | `brand.coral`, `accent.coral` |
| Fondo de bloque destacado | gris neutro | azul hielo `#DCEBF5` | `bg.tint`, `bg.hielo` |
| Línea | `#E6E3DE` / `#D9D6D0` (cálida) | `#D5E0EA` / `#B6C6D6` (fría) | `brand.line`, `brand.lineStrong` |
| Modo oscuro (fondo) | `#09090b` | marino 900 `#07153A` | `bg.page` |
| Foco | gris 700 | marino 700 | `ring.primary` |
| Retirados | `#D62828`, `#FF5A5A` | ninguno en `src/` | verificado con grep |

## 2. Contraste (WCAG 2.x)

| Par | Razón | Resultado |
|---|---|---|
| Marino sobre blanco | 16,0 | AA y AAA |
| Marino sobre azul hielo | 13,2 | AA y AAA |
| Gris de texto `#5B6573` sobre blanco | 5,9 | AA |
| Gris de texto sobre azul hielo | 4,85 | AA |
| Rojo de texto `#BA2A31` sobre blanco | 6,1 | AA |
| **Coral sobre blanco** | **3,05** | **Solo texto grande**; no AA en texto normal |
| **Blanco sobre coral** | **3,05** | **No usar**: el botón coral lleva texto marino |
| Marino sobre coral | 5,2 | AA |
| Gris aluminio sobre blanco | 3,1 | Solo bordes e íconos |
| Blanco sobre verde WhatsApp accesible | 5,0 | AA |

## 3. Hex fuera de `theme/tokens/`

Quedan 292 literales, en cuatro grupos:
- Dibujos técnicos en SVG de perfiles y vidrio (`entities/system/ui/svgDrafts*.tsx`, `svgPresets.ts`, `SystemArchitecturalSvg.tsx`, `entities/quote/ui/Window2DPreview.tsx`, `screens/ImagenGenerator/systemVisualSpecs.ts`): representan materiales reales (aluminio, vidrio), no la marca. Se dejan.
- Estilos del mapa (`shared/components/map/mapStyles.ts`): los exige la API del mapa.
- Propuesta editorial y ubicación dentro de `/design-system`: son prototipos con su propia paleta de exploración.
- Metadatos (`app/layout.tsx`, `app/manifest.ts`) e impresión (`styles/global.css`): no admiten tokens de Chakra.

Pendiente de migrar en lotes siguientes: `TokensSection.tsx` y `BrandSection.tsx` de `/design-system` aún muestran la paleta v1.0 como texto.

## 4. Hallazgos

1. El manual v2 dice "Inter en todo"; la decisión de Luis y el código usan Lora para títulos e Inter para texto. Se mantiene Lora + Inter.
2. El manual v2 contradice reglas de AGENTS.md (fabricación, zona, constitución, RUC). Ver `docs/10-planes/PENDIENTES.md`.
3. El manual v2 pide botones rojos con texto azul noche: ya implementado como variante `coral`.
4. El manual v2 usa "Blanco hielo `#F7F9FB`" como fondo de página; el sitio sigue en blanco hasta que Luis apruebe el cambio (páginas públicas congeladas).
