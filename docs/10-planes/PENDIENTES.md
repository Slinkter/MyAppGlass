# Pendientes del proyecto

> **Única lista de trabajo abierto.** Cuando se abre un trabajo, se anota aquí; cuando se termina, se borra de aquí y se registra en `11-changelog/CHANGELOG.md`.
> Preguntas detalladas al dueño (con ayuda y ejemplos): `PREGUNTAS-PENDIENTES.md`.
>
> Última revisión: 2026-12-21, rama `chore/typescript-7-1`.

---

## 1. Urgente

- **Producción sin actualizar:** `gyacompany.com/vidrieria/surco` responde 200 (2026-12-21); falta el deploy de hosting.

- **Revisar en local la página de servicio** (rama `feat/ux-servicio-ventana`): escritorio y celular, las demás páginas de servicio, qué significa "arenado limaino", si se muestran también los colores Blanco y Champagne y si Serie 25 y 62 corresponden a ventanas.

- **Fotos de la galería de ventana:** recortadas en todos los equipos. Inventario e instrucciones en `docs/09-seo-y-contenido/retoque-fotos-ventana/`; falta aprobar el marco 4:3, autorizar el retoque con IA y confirmar si las de Serie 20 y 3831 son reales.

- **Optimizar imágenes del sitio** (`docs/09-seo-y-contenido/optimizacion-imagenes/`): en curso el lote de inicio; faltan servicios y proyectos, integrar las versiones y decidir sobre Firebase Storage (no borrarlo mientras Firestore y `/admin` lo usen).

- **Fotos locales** (rama `feat/imagenes-locales`): revisar y publicar. Tras publicar fotos nuevas desde `/admin`, correr `pnpm run build && node scripts/imagenes-locales.mjs && pnpm run build`. `/admin` aún sube a Storage: decidir si se cambia.

## 2. Para publicar (dueño)

1. Restringir por referente HTTP en Google Cloud las claves de Maps, Firebase y reCAPTCHA (`gyacompany.com`, `localhost`).
2. Verificar el mapa en local con `?debug=1` tras reiniciar `pnpm run dev`.
3. Dejar una sola línea en `.env` para `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_CONTACT_API_URL`, `NEXT_PUBLIC_STATUS_API_URL` y `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`.
4. Revisar en pantalla: radios nuevos, tarjeta de proyecto, héroe oscuro, `SplitProjectRow`, prototipos de ubicación (360 y 1280 px), `/design-system` en modo oscuro y la tarjeta de obra del mapa.
5. Deploy de hosting: `pnpm run deploy:hosting`.
6. Actualizar los artículos del blog en Firestore (colección `blogPosts`): conservan el texto anterior ("12 años", Indecopi, cifras borradas). Opciones: editarlos desde `/admin/blog` (recomendada) o agregar `--actualizar` a `scripts/migrate-blog-to-firestore.mjs`, con respaldo previo. Escribir en producción requiere autorización.

## 3. Trabajo técnico (Claude), sin decisiones previas

- **Auditorías UX/UI** (`docs/12-auditorias/2026-12-19-*`): UX-12 (tres listas de servicios), UX-13 (`Serie 3831`), UX-16 (texto alternativo). *(Cerrados en `feat/dark-titanium-ux-polish`: UX-14, UX-17 en `/blog`, UI-07 adorno `S/.` y dropzone, UI-09, UI-10, UI-11).*
- **Home en móvil (360 px, CPU 4x):** LCP ~3 s y TBT 1,0–1,3 s. Diferir secciones bajo el pliegue (pesos de `Lora` recortados a `700` en `feat/dark-titanium-ux-polish`; la animación del H1 requiere decisión del dueño).
- **Descarga del PDF** de presupuestos contra Storage real: sin verificar.
- **Hoja web:** numerar "Hoja N de M" cuando la hoja 1 crece más de un A4.
- **Nota interna** separada de "Notas para el cliente" (baja prioridad).
- **IGV en pantalla del cotizador:** `quoteTotals` ya calcula subtotal, IGV y total; falta mostrarlo.
- **404 de precarga:** comparar con `main` para saber si ya existían.
- **Menú móvil:** probar el botón atrás en un teléfono real.
- **Optimizar 5 componentes:** `FloatingPanel`, `ProjectCarousel`, `OrderDraftContext`, `PrototypeTimeline`, `ProjectDetail`.
- **Fusionar `field*`/`badge*`** del tema.
- **Design system:** validar curvas de movimiento con `nav-back`. *(Migración de `TokensSection`/`BrandSection` a la paleta v2 y Titanio Oscuro cerrada en `feat/dark-titanium-ux-polish`).*
- **CI:** pruebas de reglas de Firestore y Storage, y job opcional de Playwright.

## 4. Bloqueado por el dueño

### Presupuestos formales (CRM)

- Recargo 5 % por tarjeta, anulación y vencimiento (A2, A3).
- **PDF:** confirmar cuentas BBVA, QR, dirección ("Av. Los Fresnos 1250" o "Mz H Lt 16"), forma de pago, plazo y hex exactos de Figma (`docs/06-presupuestos/diseno-hoja-figma.md`).
- **`costPrice`** es de lectura pública: moverlo a una colección solo admin (A5).
- **Acceso a `/presupuesto`:** endurecer `presupuestos_solicitados` para que no se cree sin sesión. UX-01, 02, 07–10 y UI-06, 10, 14 (2026-12-15) esperan a que se abra al cliente.
- **Motivo de cada cambio de estado:** toca `cambiarEstadoPresupuesto` en functions.
- **"Mis presupuestos" en `/mi-cuenta`** (B6): reglas nuevas, guardar el `uid` y leer el formato antiguo (`params`) y el v2.
- **Despliegue del módulo**, con autorización y en este orden: functions → claims en producción (`--apply --prod`) → hosting → reglas.

### Servicios, blog y proveedores

- `[POR CONFIRMAR]` de `docs/09-seo-y-contenido/contenido/servicios/REVISION.md`, costo y flete de espejos (B1, B2).
- Espesores de espejo y si se ofrece "Retroiluminado LED" (B5).
- Fotos reales de `espejos`, `frenos-hidraulicos` y `mantenimiento` (B3); una foto mayor para `projects/13`.
- Ejecutar `apply-service-catalog.mjs` y `migrate-blog-to-firestore.mjs` con `--apply --prod` (B4), luego rebuild para el `sitemap.xml` y revisión a 360 px.
- Entrevista de proveedores (`docs/07-datos/dashboard-proveedores/entrevista.md`, C1) y catálogo de Favitem (C2); 435 registros sin precio.
- Pedido de compra desde el panel y más sistemas en el cotizador: fases posteriores.

### Cotizador: precios

- Precios, unidad e IGV por sistema (P19–P24, D1) y porcentaje de antirruido (D2).
- Series 35 y 62 y alineación de `pricing.ts` con el catálogo (P10, P21).

### Marca y diseño

- **Manual v2 contra `AGENTS.md`:** "fabrica", zona sin la excepción de obras grandes, fecha de constitución, RUC, nombre comercial y tipografía.
- **Tokens MD3 y variantes** (~83 archivos, P12, E2), escala de h1 y texto mínimo (P16, E1) y después la hoja A4 con la marca.
- Fondo "blanco hielo" del manual (hoy blanco).
- Paneles del mapa al 88 %, navbar al 70 % y `glass.ts`: vidrio o sólido.
- Tokens de ancho de borde y `surface.card` translúcido en modo oscuro.
- Barra de escritorio: apagada (`SHOW_DESKTOP_NAV=false`); la respuesta a P14 quedó sin efecto.
- Paleta de render: dejarla en `systemVisualSpecs.ts` o moverla a `renderPalette.ts`.
- Etiquetas "ADMIN GYA" y "Administrador GYA".

### Otros

- **Contratos de Gemini** (`tipos.ts`, `openapi.yaml`, SQLite): no están en este equipo; con ellos se implementan los 17 estados (ADR 0007).
- Carpetas `.agents/`, `.gemini/`, `.opencode/`, `.impeccable/`: conservar o no.
- Términos, garantías y políticas: solo con datos confirmados.
- Bug "vuelvo a Home y veo el footer" (P34): el dueño lo revisa al final.

## 5. Decisiones vigentes que frenan trabajo

| Ref. | Decisión |
| --- | --- |
| P1 | Las claves de API se rotan al terminar el proyecto. |
| P5, P6 | `f28b102` se queda; antes de desplegar se prueba en el emulador. |
| P7, P28, P30–P33 | En pausa o "no": App Check y correlativo, Sentry y auditoría en functions, `opencode.json`, deploy por GitHub Actions, deploys automáticos y checklist de Google Maps. |
| P9 | Mostrar subtotal, IGV y total; 5 % adicional con tarjeta. |
| A1 (2026-12-21) | Los precios de `productos` incluyen IGV. |
| 2026-12-21 | Garantía de 3 meses (venta o instalación), presupuesto vigente 24 horas, instalación en 12 días hábiles y `/presupuesto` solo para admin. |
| 2026-12-21 | Se mantiene el diseño v2 actual (`Lora` + `Inter`, radios v2); modo oscuro actualizado a **Titanio Oscuro** (`#0D0E11` / `#14161A` / `#1C1F24` / `#2B3038`, borde de input `#6B7787`). |
| P18 | El menú móvil se queda como está. |
| P25 / D3 | Realidad aumentada en pausa hasta tener modelos `.glb` y `.usdz`. |
| D4 | Blog: revisar e informar lo incompleto; no publicar nada nuevo. |
