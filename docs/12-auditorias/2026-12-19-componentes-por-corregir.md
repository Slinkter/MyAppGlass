# Componentes por corregir: nombres y comentarios que no coinciden con lo que se ve

Fecha: 2026-12-19. Solo lectura: no se cambió código. Origen: el card de la sede se describía como "Apple Maps / Liquid Glass" y en pantalla es una tarjeta blanca de texto marino con un botón. El nombre prometía más de lo que se ve. Esta lista reúne los mismos casos en el resto del sitio.

Estado de verificación: los archivos de las secciones A y C salen de búsquedas con grep sobre `apps/web/src` y están confirmados en el código. La sección B es una lista de archivos con `backdropFilter`; **no se ha comprobado en pantalla cuáles se ven realmente translúcidos**.

## A. Referencias a "Liquid Glass" / Apple / guías externas (prioridad alta)

Son comentarios y nombres que citan guías (`maps.md ›`, `liquid-glass.md ›`) y estilos que el diseño de marca no usa. Cambiar el nombre y el comentario, sin tocar el aspecto.

| Archivo | Qué dice hoy | Corrección propuesta |
| ------- | ------------ | -------------------- |
| `features/location/immersive/floatingPanelStyles.ts` | `liquidGlassRegular`, "Liquid Glass Regular", `placeCardAnchor` | Renombrar a `floatingCardSurface` y `floatingCardAnchor`; comentario: tarjeta flotante casi opaca (88 %), con desenfoque solo desde md |
| `features/location/immersive/StorePanel.tsx` | "Place Card ... `maps.md`, `liquid-glass.md`" | Quitar las citas; describir lo que hace |
| `features/location/immersive/ProjectDetail.tsx` | Citas `liquid-glass.md` en 3 comentarios | Igual |
| `features/location/immersive/ProjectCarousel.tsx` | "Contenedor único de Liquid Glass (`GlassEffectContainer`)" | Igual; `GlassEffectContainer` es un componente de Apple que no existe aquí |
| `shared/constants/layout.ts` | Comentario de `GLASS_FALLBACK_CSS` | Renombrar a `TRANSLUCENT_FALLBACK_CSS` o aclarar el comentario |
| `shared/constants/glass.ts` | Variantes `glass*` | Revisar si los nombres dicen lo que se ve (ahora `glassLightOnPhoto` es oscuro en modo oscuro) |
| `shared/providers/theme/tokens/fonts.ts` | Coincidió con la búsqueda de Apple/HIG | Leer y decidir; puede ser una cita legítima de la pila tipográfica del sistema |

Nota: `app/layout.tsx` con `apple: { url: "/logovcr.png" }` es el ícono de iOS (`apple-touch-icon`): es correcto, no se toca.

## B. Superficies con `backdropFilter` (29 archivos): decidir vidrio real u opaco

Si el fondo es casi opaco, el desenfoque no se ve y solo cuesta rendimiento en móviles antiguos. Para cada una, decidir: dejar el vidrio (fondo menos opaco) o pasar a superficie sólida.

- Mapa y ubicación: `ImmersiveLocationMap.tsx`, `LocationMap.tsx`, `ProjectCarousel.tsx`, `floatingPanelStyles.ts`.
- Navegación y layout: `widgets/Navbar/AuraNavbar.tsx`, `widgets/AdminLayout/AdminLayout.tsx`, `shared/components/aura/AuraSurface.tsx`, `shared/ui/dialog.tsx`.
- Galería: `shared/components/common/Gallery.tsx`, `gallery/GalleryViewer.tsx`.
- Modales de éxito: `features/contacto/components/ContactSuccessModal.tsx`, `features/reclamation-book/components/SuccessModal.tsx`.
- Tarjetas y admin: `entities/client/ui/ClientCard.tsx`, `features/admin/components/AlbumGalleryUploader.tsx`, `ImageUploadZone.tsx`, `ProjectAdminTable.tsx`, `ServiceAdminTable.tsx`, `screens/Admin/reports/OrdersList.tsx`, `ReportsMetrics.tsx`, `screens/Admin/sales/ClientDataCard.tsx`, `OrderSuccessBanner.tsx`, `OrderSummaryCard.tsx`, `ProductPickerCard.tsx`.
- Otros: `screens/Auth/LoginScreen.tsx`, `screens/SimuladorAI/simulador/ChatAssistant.tsx`, `PhotoSimulationCard.tsx`, `ProductSelector.tsx`.

Acción sugerida: medir la opacidad real de cada fondo y listar cuáles son decorativos. Verificarlo en pantalla antes de cambiar.

## C. Nombre corto de la empresa (regla: nombre completo siempre, sin nombre corto)

AGENTS.md §3: "Nombre completo siempre; sin nombre corto". Estos textos usan "GYA Company", "GYA" o similares.

| Archivo | Texto |
| ------- | ----- |
| `app/page.tsx:17` | `"GYA Company"` (keywords) |
| `app/manifest.ts:8` | `short_name: "GYA Company"` |
| `app/navbarmobil-1..4/page.tsx`, `app/design-system/page.tsx` | títulos "… \| GYA Company" (rutas de laboratorio, `noindex`) |
| `app/proyectos/[projectId]/page.tsx:43` | "Proyecto \| GYA Glass & Aluminum" |
| `app/blog/ver/page.tsx:8` | "Blog Técnico GYA" |
| `features/home/components/clients/ClientsSection.tsx:29` | `seoTitle` "… GYA Company" |
| `features/home/components/features/FeaturesSection.tsx:37` | `seoTitle` "… GYA Company" |
| `widgets/StoreSection/StoreSection.tsx` | `seoTitle` "Ubicaciones - GYA Company" |
| `features/location/immersive/StorePanel.tsx:36` | `aria-label="Sede principal de GYA"` |
| `features/admin/components/BlogPostFormModal.tsx:87, 237` | autor por defecto y placeholder "GYA Company" |
| `features/admin/components/reports/PrintOrderModal.tsx:105` | "Taller GYA" |
| `features/reclamation-book/components/ReclamationForm.tsx:31` | `alt="GYA Glass & Aluminum"` |
| `shared/utils/seoSchemas.ts:19, 36, 119` | `alternateName: "GYA Company"` y "Navegación Principal GYA Company" |
| `screens/ImagenGenerator/ImagenGeneratorScreen.tsx:216` | "foto real de GYA" |

Decidir con el dueño: `alternateName` y `short_name` del manifest pueden ser deliberados (SEO y nombre bajo el ícono, límite de ancho). Marcar los que son excepciones y documentarlas.

Comentarios internos que mencionan "GYA Company" (`features/home/data/clients.ts`, `shared/data/bankAccounts.ts`): prioridad baja, solo si se tocan esos archivos.

## D. Cómo evitar que se repita

1. **Nombrar por lo que se ve, no por el estilo de referencia.** Un componente se llama por su función o su estructura (`floatingCardSurface`), nunca por un estilo ajeno (Liquid Glass, Material, Apple).
2. **No citar guías externas dentro de los componentes** (`maps.md ›`). Esas citas van en `docs/` (por ejemplo `apps/web/DESIGN.md`), con enlace.
3. **Todo comentario que afirme un efecto visual se comprueba con una captura o una medición** antes de escribirse (opacidad, desenfoque, contraste, radio).
4. **Revisión previa a fusionar:** para cada componente tocado, comparar nombre y comentario con lo que se ve a 360 y 1280 px, en claro y oscuro.
5. **Búsqueda automática** en `qa-gates`: fallar si `src/` contiene `liquid`, `GlassEffect`, `\.md ›` o `GYA Company`, con una lista corta de excepciones documentadas (`alternateName`, `short_name`). Es una verificación de texto, no requiere dependencias.
6. **Regla en el design system:** cada superficie translúcida declara su opacidad y por qué la necesita; si el fondo pasa de 85 %, se usa superficie sólida.

## Orden sugerido

1. Sección A (renombrar y limpiar comentarios): sin cambio visual, una hora de trabajo.
2. Sección C, salvo las excepciones que decida el dueño.
3. Sección D, punto 5: la búsqueda automática en `qa-gates`.
4. Sección B: medir y decidir; es la que puede cambiar el aspecto.
