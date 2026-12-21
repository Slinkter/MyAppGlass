# Auditoría y pulido de `/design-system` (2026-12-21)

Rama: `feat/dark-titanium-ux-polish`  
Alcance: revisión integral de las **12 pestañas** de `http://localhost:3000/design-system` en **1280 claro**, **1280 Titanio Oscuro** y **360 oscuro** en Chrome real (headless aislado vía Playwright), más corrección y registro completo de los **6 hallazgos** detectados.

---

## 1. Hallazgos y resultados (Antes → Después)

| # | Severidad | Zona / Archivo | Antes | Después |
| --- | --- | --- | --- | --- |
| 1 | Alta | `apps/web/src/entities/quote/ui/QuoteSheet.tsx` *(componente real compartido)* | 3 textos sobre papel blanco (`bg="white"`) usaban `color="text.heading"` (`#F3F5F7` en oscuro → `1,05–1,09:1`, invisibles). | Cambiados a `sheet.navy` (`Heading`, `TOTAL`) y `sheet.ink` (encabezado de partida), fijos en `#0B1F4B` en ambos modos. |
| 2 | Alta | `AuraDesktopNav.tsx`, `NavigationShowcase.tsx`, `NavbarVariants.tsx`, `NavSection.tsx` | Desborde móvil en `Navegación y barras` (`394/360 px`), texto `"Inicio"` vulnerable antes de medir `pill`, y `NavSection` listaba `"Cotizador de presupuestos"`, omitía `S.A.C.` y decía `"en negro"`. | Contenedores con `overflowX="auto"` / `minW="0"`; respaldo SSR de `bg="text.heading"` en `AuraDesktopNav`; `NavSection` usa `companyData.razonSocial`, quita `"Cotizador de presupuestos"`, alinea footer demo a Titanio Oscuro y dice `"en marino"`. |
| 3 | Media | `TokensSection.tsx`, `BrandSection.tsx` | Documentación v1 con `#111111` ("Negro de marca"), muestra coral con texto blanco (`3,05:1`), `state.*` descritos como negro y frase `"Reducción de ruido referencial: 50 %"`. | Migrado a marca v2 (**Marino `#0B1F4B`**, **Azul hielo `#DCEBF5`**, **Coral `#FF5A5F`** con `accent.onCoral` `5,2:1`) + **Titanio Oscuro** (`#0D0E11` / `#14161A` / `#1C1F24` / `#2B3038` / `#6B7787`). `state.*` actualizados a `marino`. Retirada la cifra de ruido no verificada. |
| 4 | Media | `BrandModulesV2Showcase.tsx` | Palabra `"PRESUPUESTO"` en `brand.coral` sobre `bg.tint` (`#DCEBF5` en claro) → contraste `2,51:1`. | Cambiado a `accent.coralText` (`#BA2A31` sobre `#DCEBF5` y `#FF8A8E` sobre `#1C1F24`, `>= 4,5:1`) con nota explicativa. |
| 5 | Baja | `GalleryShowcase.tsx`, `ImageRevealShowcase.tsx` | `MosaicCell` usaba `bg="bg.subtle"` y `overlay.glass` (`0,60`) bajo leyendas blancas; `ImageRevealShowcase` describía `brand.ink` como "negro". | `MosaicCell` usa `bg="brand.ink"` y `bg="overlay.strong"` (`0,78`) para legibilidad alta siempre. Copy actualizado a "marino". |
| 6 | Baja | `EditorialCardsShowcase.tsx`, `FormStatesSection.tsx`, `HeroSection.tsx`, `LandingsSection.tsx`, `MobileUxSection.tsx` | Demos de cobertura con `"Surco"` y 5 distritos, `"borde negro"` / `"acción principal negra"`, `Glass & Aluminum Company` sin `S.A.C.` y plazo pendiente en FAQ. | Actualizados a **Solo La Molina** (obras grandes en Lima caso por caso; obras entregadas reales como Palmer — Breña conservadas), plazo `12 días hábiles`, razón social con `S.A.C.`, y referencias a marino / Titanio Oscuro. |

> **Nota sobre separación de componentes:** `QuoteSheet.tsx` y `AuraDesktopNav.tsx` son componentes reales compartidos con la web pública/admin. Los demás cambios viven exclusivamente en `apps/web/src/screens/DesignSystem/`.

---

## 2. Registro archivo por archivo

### Componentes compartidos
- `apps/web/src/entities/quote/ui/QuoteSheet.tsx` — líneas de color en `Heading` (`sheet.navy`), `Td` de grupo de partida (`sheet.ink`) y `TOTAL` (`sheet.navy`).
- `apps/web/src/widgets/Navbar/AuraDesktopNav.tsx` — añadido `borderRadius="full"` y respaldo de fondo `bg={isActive && !pill ? "text.heading" : undefined}` en el ítem activo antes de que `ResizeObserver` mida la píldora.

### Secciones de `/design-system`
- `apps/web/src/screens/DesignSystem/sections/NavigationShowcase.tsx` — `overflowX="auto"` y `py="1"` en `AuraDesktopNav`; `minW="0" overflowX="auto"` en `AdminNav`; `minW="0"` en `Tabs`.
- `apps/web/src/screens/DesignSystem/sections/NavbarVariants.tsx` — `minW="0"` en el contenedor de cada variante.
- `apps/web/src/screens/DesignSystem/sections/NavSection.tsx` — retirado `"Cotizador de presupuestos"` de `SITELINKS`; `{companyData.razonSocial}`; `_dark` con `titanio.800` / `titanio.borderStrong` en `SitelinksFooter`; texto `"en marino"`.
- `apps/web/src/screens/DesignSystem/sections/TokensSection.tsx` — tablas `BRAND_TOKENS`, `SURFACE_TOKENS`, `LINE_TOKENS`, `TEXT_TOKENS`, `STATE_LAYER_TOKENS` y descripciones de `Marca`, `Acento coral` y `Superficies` migradas a v2 + Titanio Oscuro.
- `apps/web/src/screens/DesignSystem/sections/BrandSection.tsx` — `Marino` en símbolo monocromo, `SWATCHES` actualizado a 6 muestras (incluye `Azul hielo`, `Titanio oscuro` y `Coral` con `accent.onCoral`), regla de acento actualizada y voz sin cifra `50 %`.
- `apps/web/src/screens/DesignSystem/sections/v2/BrandModulesV2Showcase.tsx` — `PRESUPUESTO` con `accent.coralText` y nota actualizada.
- `apps/web/src/screens/DesignSystem/sections/GalleryShowcase.tsx` — `MosaicCell` con `bg="brand.ink"` y `figcaption` con `bg="overlay.strong"`.
- `apps/web/src/screens/DesignSystem/sections/ImageRevealShowcase.tsx` — `"fondo base marino de la marca (brand.ink)"`.
- `apps/web/src/screens/DesignSystem/sections/EditorialCardsShowcase.tsx` — demo ficticia cambiada de `"Edificio Corporativo El Derby / Surco, Lima"` a `"Residencia Las Lagunas / La Molina, Lima"`.
- `apps/web/src/screens/DesignSystem/sections/FormStatesSection.tsx` — `ZONES = ["La Molina"]` con opción `"Otro distrito (solo obras grandes)"`; `"borde marino"`.
- `apps/web/src/screens/DesignSystem/sections/HeroSection.tsx` — cobertura `La Molina (y obras grandes en Lima, caso por caso)`, `S.A.C.` y `"acción principal marino"`.
- `apps/web/src/screens/DesignSystem/sections/LandingsSection.tsx` — `DistrictLanding` de Surco reemplazada por `La Molina` con datos de servicio, FAQ con `12 días hábiles` y Solo La Molina, `CtaBand` adaptada a Titanio Oscuro.
- `apps/web/src/screens/DesignSystem/sections/MobileUxSection.tsx` — `ZONES = ["La Molina"]` y alerta `outOfZone` alineada a Solo La Molina.

### Documentación
- `docs/12-auditorias/2026-12-21-design-system-audit.md` (este archivo).
- `docs/10-planes/PENDIENTES.md` — cerrada la migración de `TokensSection`/`BrandSection` a la paleta v2.
- `docs/11-changelog/CHANGELOG.md` — registrada la entrada `[2026-12-21] - Auditoría y pulido de /design-system y Titanio Oscuro`.

---

## 3. Verificación posterior

Re-auditoría en Chrome headless aislado (Playwright) sobre `http://localhost:3000/design-system`:

| Comprobación | Resultado |
| --- | --- |
| Errores de consola (`1280` claro / `1280` oscuro / `360` oscuro) | **0 / 0 / 0** |
| Errores de página (`pageerror`) | **0 / 0 / 0** |
| Imágenes rotas en las 12 pestañas | **0** |
| Desborde horizontal en `360 px` oscuro (`12/12` pestañas) | **0 / 12** (`360/360 px`) |
| `QuoteSheet` (`Heading`, `Td`, `TOTAL`) en claro y Titanio Oscuro | **16,01:1 / 15,34:1 / 16,01:1** (`rgb(11, 31, 75)` sobre papel blanco) |
| `BrandModulesV2Showcase` (`PRESUPUESTO`) | **4,98:1** en claro (`#BA2A31` sobre `#DCEBF5`) · **7,30:1** en oscuro (`#FF8A8E` sobre `#1C1F24`) |
| `AuraDesktopNav` (`Inicio` activo sobre píldora) | **16,01:1** en claro · **15,12:1** en Titanio Oscuro |
| `GalleryShowcase` (`MosaicCell` leyenda blanca) | `rgba(0, 0, 0, 0.78)` sobre base `brand.ink` (`#0B1F4B`) |
| Referencias `#111111` o `Surco` en `screens/DesignSystem` | **0** |

Gates de código: `pnpm run typecheck && pnpm run lint && pnpm run build` (0 errores).
