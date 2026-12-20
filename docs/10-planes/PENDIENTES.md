# Pendientes del proyecto

> **Única lista de trabajo abierto.** Cuando se abre un trabajo, se anota aquí; cuando se termina, se borra de aquí y se registra en `11-changelog/CHANGELOG.md`.
>
> Dividido en dos partes:
>
> - **Parte 1: trabajo técnico.** Lo que puede hacer Claude, ordenado de lo más fácil a lo más complicado.
> - **Parte 2: decisiones del dueño.** Preguntas que solo el dueño puede responder. Escribe tu respuesta debajo de cada una.

---

## PARTE 1: Trabajo técnico (Claude)

### Para terminar la jornada (2026-12-19): lo que falta para publicar

Orden sugerido. Lo marcado **(dueño)** no lo puede hacer Claude.

1. **(dueño) Corregir `firebase.json`:** mover el bloque `"redirects"` dentro de `"hosting"`. Hoy está en la raíz y no tiene efecto. Validar con `node -e "JSON.parse(require('fs').readFileSync('firebase.json','utf8'))"`.
2. **(dueño) Restringir las claves por referente HTTP** en Google Cloud: Maps, Firebase y el dominio de reCAPTCHA (`gyacompany.com`, `localhost`).
3. **(dueño) Verificar el mapa en local** con `?debug=1` tras reiniciar `pnpm run dev`. Si sigue el mensaje de clave, el panel no lo captura: hay que registrarlo en el hook.
4. **(dueño) Deploy de hosting:** `pnpm run deploy:hosting`. Solo después del paso 1. Hasta entonces `gyacompany.com` sigue con la versión anterior (`/vidrieria/surco` responde 200).
5. **(dueño) Merge** de `chore/jornada-2026-12-19` a `main` y `git push`. Están denegados para Claude por la configuración de permisos del proyecto.
6. **Cerrado (2026-12-20):** `/servicios` y `/proyectos` agregados a `app/sitemap.ts`.
7. **Cerrado (2026-12-20):** el token de `storageAdapter.uploadPdf` no sobra: el panel obtiene el enlace con `getDownloadURL` (`getBudgetPdfUrl`), que exige `firebaseStorageDownloadTokens` en los metadatos. Se deja como está.
8. **(dueño) `.env`:** dejar una sola línea de `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_CONTACT_API_URL` y `NEXT_PUBLIC_STATUS_API_URL` (repetidas con el mismo valor).
9. **(dueño, con autorización) Blog en Firestore:** los artículos publicados en la colección `blogPosts` siguen con el texto anterior (tuteo, "12 años", Indecopi y cifras ya borradas de `blogPosts.ts`). `scripts/migrate-blog-to-firestore.mjs` no los actualiza: omite los slugs que ya existen. Opciones: (a) editarlos a mano desde `/admin/blog` (recomendada, no pisa cambios del panel); (b) agregar una opción `--actualizar` al script, con respaldo previo, que sobrescribe los artículos y borra cualquier cambio hecho en el panel después de la primera migración. Escribir en producción requiere autorización explícita.
10. **(dueño) Revisión en pantalla:** radios nuevos, tarjeta de proyecto, héroe oscuro, `/design-system` en modo oscuro y el card de obra del mapa (no se pudo abrir sin clave).
11. **(dueño) Decisiones pendientes:** los paneles del mapa al 88 % y la navbar al 70 % (vidrio o sólido), y las demás decisiones de la Parte 2.

Pendientes que no bloquean la publicación: rendimiento de la home (LCP ~3 s, TBT 1,0 a 1,3 s), hallazgos UX-12, UX-13, UX-14, UX-16 y UI-09 a UI-11, y el texto de `CompanyPoliciesView` sobre plazos de instalación.

Última revisión: 2026-12-19 (cierre de la jornada, ver "Bloque en curso: tanda final"), rama `chore/jornada-2026-12-19`, último commit de código `0359f4ac`. La rama `chore/migrate-ts7-oxlint-oxfmt` ya está fusionada a `main`. Preguntas abiertas para el dueño: `docs/10-planes/PREGUNTAS-PENDIENTES.md`.

### Estado de la rama actual

`chore/migrate-ts7-oxlint-oxfmt` se fusiona a `main` (autorizado por el dueño el 2026-12-17): migración a TS 7 / Next 16.5 / Oxlint / Oxfmt, `apps/functions` migrado a TypeScript (ADR 0012 Fase 2), Olas 1 y 2 de arquitectura, rediseño de home y panel, modo oscuro en negro neutro, React Doctor 92 y cierre UX/UI. Las ramas `feat/editor-hoja-a4`, `refactor/ai-first-docs-design-system` y `feat/dashboard-proveedores` ya no existen (salvo la última en local).

- **Navbar de escritorio:** apagada por decisión del dueño (`SHOW_DESKTOP_NAV=false`, 2026-12-19). Falta actualizar P14, porque la barra de 4 enlaces que aprobó allí no se ve en escritorio.
- **Contradicción a resolver con el dueño:** el changelog registra modo oscuro en negro neutro (`#121212`/`#1E1E1E`), mientras `AGENTS.md` §3 presenta el negro como retirado del color de marca.
- **Specs nuevos (borrador para revisar):** `docs/06-presupuestos/especificaciones/` — `crm-admin-servicios-proyectos.md`, `cotizador-cliente.md` y `presupuestos-formales.md`, con historias de usuario (HU), reglas de negocio (RN) y criterios de aceptación (AC).
- **Hecho:** fusión de `chore/migrate-ts7-oxlint-oxfmt` a `main` autorizada por el dueño el 2026-12-17. Ya está en `main`; se registra en el changelog.

### Bloque en curso: editor A4 de presupuestos y planos 2D

Hecho: editor 100 % editable sobre la hoja A4 con 4 campos opcionales de cliente, planos 2D arquitectónicos CAD (`F`, flechas, discontinuas, sin cotas para el cliente), hoja A4 editorial alineada a `DESIGN.md` (ADR 0009), anexo de croquis de 9 tarjetas por hoja, PDF sin hoja en blanco final, auditoría UX/UI cerrada (`docs/12-auditorias/2026-12-15-presupuesto-a4-ux-ui.md`) y PDF de functions rehecho con el diseño de Figma. El editor ya está en `main`. Abierto:

- **Nota interna separada de "Notas para el cliente"** (baja prioridad).
- **Confirmar con el dueño** (diseño de Figma, `docs/06-presupuestos/diseno-hoja-figma.md`): dirección de la empresa ("Av. Los Fresnos 1250" o "Mz H Lt 16"), cuentas BBVA y QR que se imprimen, y si copiar los hex exactos de Figma. Falta numerar "Hoja N de M" cuando la hoja 1 crece más de un A4 en la web.

### Bloque en curso: marca, contratos, design system y documentación

- **Imágenes de servicios y proyectos (2026-12-19):**
  - Fotos chicas (p. ej. `projects/13`, 900 px) siguen blandas en pantallas densas: el original no tiene más resolución y no hay variante mayor. Requiere una foto de mayor tamaño.
  - Fotos reales de `espejos` y `frenos-hidraulicos` (hoy placeholders locales; el admin ya muestra "Sin foto real").
- **Auditoría de `/design-system` (2026-12-19):**
  - Radios de la app: 195 usos de `xl`/`2xl`/`3xl` migrados a `card`, `field` y `modal`; el token `xl` (28 px) se eliminó de `tokens/sizes.ts`. Falta revisión visual del dueño con capturas antes/después (guardadas en el scratchpad de la sesión; hay que copiarlas a un lugar durable si se quieren conservar).
  - Pendiente de revisión visual: `SplitProjectRow` (cambio a `brand.primary`) y los radios nuevos de los prototipos de ubicación, con capturas a 360 y 1280 px.
  - Paleta de render de aluminio y vidrio en `systemVisualSpecs.ts` (hex a propósito): abierta la opción de moverla a `renderPalette.ts`. Decide el dueño si se hace o se deja.

Hecho: docs numerados, `.claude/`, tokens marino/coral/hielo, recetas `timeline` y `totals`, `/marca`, `/design-system` unificado y demo de presupuestos. Abierto:

- **Acceso a `/presupuesto` (regla del dueño, 2026-12-15):** solo vendedor con sesión o administrador; el cliente aún no. En la web ya está restringido con `AdminRouteGuard`, `noindex`, `Disallow` y fuera del sitemap/footer/CTAs (`2b88ece8`, `75ccee58`). Falta decidir: (a) crear el rol/claim `vendedor` (hoy solo hay `admin` y `cliente`; toca functions, `AuthContext` y reglas, y no se hace sin orden) o mantenerlo solo para admin; (b) endurecer las reglas de Firestore de `presupuestos_solicitados` para que no permitan crear solicitudes sin sesión. Los hallazgos UX-01, 02, 07, 08, 09, 10 y UI-06, 10, 14 de las auditorías del 2026-12-15 asumían un cotizador público: quedan en pausa hasta que se abra al cliente.
- **Conciliar el manual de marca v2 con AGENTS.md** (decide el dueño): el manual dice que la empresa "fabrica", "atiende solo en La Molina", constitución 26-ago-2020, RUC 20606432870 y nombre comercial "G&A Company"; AGENTS.md dice que no fabrica, fundada 2021, razón social sin nombre corto y RUC de SUNAT desactualizado. La zona ya quedó en AGENTS §3 (solo La Molina para trabajos pequeños; obras grandes de construcción son excepción), pero el manual no tiene esa excepción. También: el manual pide solo Inter; el dueño decidió Lora para títulos.
- **Contratos de Gemini** (`tipos.ts`, `openapi.yaml`, SQLite): no están en este equipo. Con ellos se implementan los 17 estados (ADR 0007) y se escriben los ADR base. Hoy hay 4 estados.
- **Motivo de cada cambio de estado:** requiere tocar las functions (`cambiarEstadoPresupuesto`); no se hizo sin pedido.
- **Fase 5 por lotes:** migrar `TokensSection`/`BrandSection` de `/design-system` a la paleta v2; revisar páginas públicas con capturas a 360 y 1280 px antes de aprobarlas; fondo "blanco hielo" del manual (hoy blanco).

- **Carpetas de otras herramientas** (`.agents/`, `.gemini/`, `.opencode/`, `.impeccable/`): se dejaron donde están; no se migraron skills a `.claude/`. Decidir si se conservan.
- **Términos y condiciones, garantías, políticas:** solo con datos confirmados por el dueño.

### Bloque en curso: tanda final (2026-12-19)

Cambios en los commits `93b830b7`, `a7cef057`, `988525db`, `980541fa` y `01758c0a` (rama `chore/jornada-2026-12-19`), verificados con typecheck, lint y build. Lo cerrado está en `docs/11-changelog/CHANGELOG.md`; el plan de la jornada, en `docs/10-planes/PLAN-TRABAJO-2026-12-19.md`. Abierto:

- **Zona: redirects (pendiente del dueño):** `/vidrieria/surco`, `/vidrieria/san-borja`, `/vidrieria/san-isidro` y `/vidrieria/miraflores` dan 404 hasta que se pegue en `firebase.json`, dentro de `hosting`, la clave `"redirects"` con 301 hacia `/vidrieria/la-molina`. Claude no edita `firebase.json`. Solo existe `/vidrieria/la-molina`.
- **Blog: artículos ya publicados** en Firestore siguen con el texto anterior (con "12 años", Indecopi y la firma con nombre corto). Las cifras y normas sin ficha de proveedor ya se borraron del código; falta resembrar Firestore, lo que requiere autorización del dueño.
- **Vigencia y plazos de instalación** de `CompanyPoliciesView`: por confirmar con el dueño. La vigencia del presupuesto ya es de 24 horas; los plazos en el código son "5 días" y "4 a 15 días".
- **Auditorías UX y UI del 2026-12-19** (`docs/12-auditorias/2026-12-19-ux-post-cambios.md` y `2026-12-19-ui-post-cambios.md`). Quedan abiertos:
  - UX-12 (tres listas de servicios), UX-13 (`Serie 3831`), UX-14 (hueco de 170 px en la galería de proyectos) y UX-16 (texto alternativo de las tarjetas).
  - UX-17: cerrado en parte.
  - UI-07: resta el input de archivo con radio 0 y el adorno "S/." con radio 8.
  - UI-09, UI-10 y UI-11.
- **Revisión en pantalla del dueño:** radios nuevos, tarjeta de proyectos, héroe oscuro y `/design-system` en modo oscuro (botones de ScrollPatterns). Capturas en el scratchpad de la sesión; hay que copiarlas a un lugar durable si se quieren conservar.
- **Sigue abierto de jornadas anteriores:** LCP y TBT de la home en móvil (ver la tabla de Nivel 4).

### Bloque en curso: CRM y presupuestos formales (ya en `main`)

Código de las Fases 0 a 7 de `docs/06-presupuestos/plan-crm-presupuestos.md` escrito; las tarjetas "Cotizador de Presupuestos" y "Presupuestos formales" ya están en `AdminHubScreen`. Spec actualizado en `docs/06-presupuestos/especificaciones/presupuestos-formales.md`. Falta:

- **Comprobar la descarga del PDF** contra Storage real (el enlace sale de `getDownloadURL` con un token que la function escribe en los metadatos). Relacionado: `storageAdapter.uploadPdf` crea un token de descarga que no se usa; decidir si se quita o se documenta (toca `apps/functions`, sin pedido no se cambia).
- **Condiciones del PDF:** el rediseño ya está en la rama actual (functions en TypeScript, `presupuestos-formales` PDF con anticipo/finiquito, términos, QR y cuentas). Falta que el dueño confirme cuentas, QR, dirección y plazo (A4).
- **IGV en `productos` (A1):** el código actual asume IGV incluido por línea; el plan original decía sin IGV. Decisión pendiente del dueño (bloqueante).
- **`costPrice` en `productos`** (lectura pública): mover a colección solo admin. Bloqueado por el dueño (A5).
- **Decisiones D1 a D7 del plan:** IGV en precios de `productos`, recargo 5 % por tarjeta, anular o vencer presupuestos (A1 a A3).
- **Desplegar, solo con autorización, en este orden:** functions → claims en producción (`--apply --prod`) → hosting → `firestore.rules` y `storage.rules`.
- **"Mis presupuestos" en `/mi-cuenta`:** hoy esa ruta solo muestra el login. Exige reglas nuevas y guardar el `uid` en cada cotización (B6).

### Bloque en curso: catálogo de 13 servicios y blog en Firestore

Fases 0 a 4 completadas. La regla de `blogPosts` ya está en `firestore.rules` y los scripts `apply-service-catalog.mjs` y `migrate-blog-to-firestore.mjs` están escritos. Spec de CRM admin en `docs/06-presupuestos/especificaciones/crm-admin-servicios-proyectos.md`. Pendiente antes de publicar:

- Responder los `[POR CONFIRMAR]` que quedan en `docs/09-seo-y-contenido/contenido/servicios/REVISION.md` (2) y los costos y el flete de espejos (B1, B2).
- Ejecutar ambos scripts con `--apply --prod` cuando el dueño autorice (B4) y hacer rebuild para que entren al `sitemap.xml`.
- Subir fotos reales de `espejos`, `frenos-hidraulicos` y `mantenimiento` (hoy placeholders) desde `/admin/servicios` (B3).
- Revisión visual a 360 px (Tarea 5.2 de `docs/09-seo-y-contenido/catalogo-13-servicios/06-FASE-5-qa-publicacion.md`).
- Textos de `approvedNewServices.ts`: ya sin "fabricación" ni garantías; queda aclarar los espesores de espejo y si se ofrece "Retroiluminado LED" (B5).

### Bloque en curso: catálogo de proveedores y pedido de compra

Rama `feat/dashboard-proveedores`; existen `entities/supplier` y `entities/system`. Documentos en `docs/07-datos/dashboard-proveedores/`. Falta que el dueño responda `entrevista.md` (C1). Hallazgos: 435 registros sin precio; Favitem sin productos en la API (C2). Nada se despliega ni se sube a la base real sin autorización.

### Bloque culminado: cotizador de presupuesto (Ventana · Nova) ✅ (2026-11-12)

- **Fases 0 a 7 completadas y verificadas:** Flujo en /presupuesto funcionando de punta a punta, con captura inmediata de contacto, selector de medidas, checkbox de La Molina y previsualización formal.
- **Render 2D SVG Integrado:** Dibujo dinámico de marcos, hojas (2 vs 4), jaladores y división de cuerpos superiores/inferiores según medidas.
- **Hoja Membretada Oficial A4 y PDF:** Con columna de dibujo 2D SVG y bloque de medios de pago autorizados (logos vectoriales SVG de Yape, Plin y BBVA).
- **Mapeo de Proveedores a 13 Servicios:** 435 productos estructurados y 5 bases de conocimiento consolidadas en docs/07-datos/proveedores/ y catalogo-proveedores-servicios.ts.
- **Acceso:** desde 2026-12-15 `/presupuesto` ya no es público: solo vendedor o admin (ver "Bloque en curso: marca, contratos…"). Lo de arriba describe la versión anterior.
- **Pruebas y Build:** Typecheck, lint y build con exportación estática de 71 páginas aprobados al 100%.

### Decisiones del dueño ya registradas (2026-11-11)

| Tema                      | Decisión                                                                                                                                                                                                                                                                                                                    | Efecto                                                                      |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| Aprobado                  | Misión y valores (P11); PDF con marca, cuenta bancaria en el pie y validez de 15 días (P13); barra de escritorio de 4 enlaces con Mi cuenta solo en el footer (P14); chip de `/contacto` con el color de texto más oscuro del tema (P15); movimiento cinematográfico en todas las páginas, con coherencia entre ellas (P17) | Pasan de "bloqueado" a "listo para hacer", por lotes                        |
| Se queda como está        | Menú móvil (P18); logo horizontal (P11); commit `f28b102`, que solo baja `versionLimit` del hosting de 5 a 2 (P5)                                                                                                                                                                                                           | Cierra esos ítems                                                           |
| MD3                       | Se aplica MD3 (tamaños, espacios, alineación, anchos) con los colores y la tipografía de la empresa (P12 y P16)                                                                                                                                                                                                             | La escala de h1 y el mínimo de texto salen de MD3, no de un número fijo     |
| Presupuesto               | Mostrar subtotal, IGV y total; sumar 5 % del total si se paga con tarjeta de crédito o débito (P9)                                                                                                                                                                                                                          | Se programa cuando haya precios (P19 a P24 siguen pendientes del dueño)     |
| Seguridad                 | Firebase API key solo para `gyacompany.com` y `localhost` (P4); antes de cualquier deploy se prueba en el emulador (P6); rotar claves al terminar el proyecto (P1); `contadores` en espera (P7)                                                                                                                             | La restricción de la API key la hace el dueño en la consola de Google Cloud |
| En pausa (respuesta "no") | Sentry, cambios en `apps/functions`, `opencode.json`, GitHub Actions, deploys y checklist de Google Maps (P27 a P33)                                                                                                                                                                                                        | Siguen bloqueados                                                           |
| Más adelante              | Bug "vuelvo a Home y veo el footer" (P34): el dueño lo revisa al final                                                                                                                                                                                                                                                      | Sin acción ahora                                                            |

### CRM de servicios y proyectos

Pedido del dueño (P7 y P10): editar servicios y proyectos en línea. Solo los 3 correos admin tienen permisos completos; los clientes no ven el dashboard. Los 3 servicios nuevos (espejos, frenos hidráulicos y mantenimiento) ya están en `entities/service/api/approvedNewServices.ts`. Falta confirmar con el dueño los costos y el flete de espejos y revisar que estén cargados en Firestore.

### Nivel 1. Verificar (sin riesgo)

| Ítem                                         | Resultado de la revisión                                                                                                                                                             |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Galerías `Gallery.tsx` y `GalleryViewer.tsx` | **No se retiran.** Están en uso por `GalleryWithThumbnails` (en `ServicePageLayout`, `VisualViewer` y `/design-system`).                                                             |
| `robots.ts`                                  | **Revisado, sin cambios.** Excluye `/admin`, `/auth`, `/mi-cuenta`, `/tienda` y `/design-system`. Hay reglas para bots de IA.                                                        |
| Redirect del slug "antiruido"                | **No existe** en `firebase.json`. Falta saber si la URL vieja fue pública (ver Parte 2, P8).                                                                                         |
| Modales del admin repetidos | **Resuelto.** Los modales usan `FormModalShell` o `AdminDialog`. |
| `generateStaticParams`                       | **Presente** en `blog/[slug]`, `proyectos/[projectId]` y `servicios/[serviceSlug]`. Falta comprobarlo con un `pnpm build` completo.                                                  |
| 404 de precarga                              | Pendiente: comparar con `main` para saber si ya existían.                                                                                                                            |
| Historial del menú móvil (Lote 1)            | **Verificado en un flujo:** abrir menú → enlace `/#proyectos` → atrás vuelve a `/contacto` en un solo paso. Falta probarlo en teléfono real.                                         |

### Nivel 2. Corto

| Ítem                                               | Estado                                                                                                                                                                                                                           |
| -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Auditorías de diseño                               | **Ejecutadas** con Playwright. Landing: 0 desbordes y 0 errores JS en 360, 768 y 1280 px. Design system: 1 fallo de contraste por contexto, 6 áreas táctiles pequeñas, 0 desbordes. El baseline se restauró tras sobrescribirse. |
| Lote 6: escala de h1 y texto mínimo 14 px          | **Bloqueado por Parte 2 (P16).**                                                                                                                                                                                                 |
| IGV en `pricing.ts`                                | P9 respondida: mostrar subtotal, IGV y total. El motor nuevo (`quoteTotals`) ya lo calcula; falta mostrarlo en la pantalla (cotizador, Fase 3). |

### Nivel 3. Medio

| Ítem                                                                                        | Estado                                                                                   |
| ------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| "Mis presupuestos" en `/mi-cuenta`                                                          | Pendiente. Debe leer el formato antiguo (`params`) y el nuevo (`{ version: 2, items }`). |

### Nivel 4. Grande

| Ítem                                                                                                                              | Estado                                                     |
| --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| Lote 4: fusionar `field*`/`badge*` del tema | Pendiente. `theme/index.ts` ya quedó en 66 líneas. |
| Optimización de 5 componentes: `FloatingPanel`, `ProjectCarousel`, `OrderDraftContext`, `PrototypeTimeline`, `ProjectDetail`      | Pendiente.                                                 |
| Movimiento cinematográfico en otras páginas                                                                                       | Aplicado en `78e1ed87` (P17). Medido (ver rendimiento móvil más abajo).  |
| Optimización de la home (360 px, CPU 4x): LCP ~3 s y TBT 1,0-1,3 s | Pendiente: diferir secciones bajo el pliegue y fuentes. La animación del H1 del héroe requiere decisión del dueño. |
| Superficies con desenfoque (`backdrop-filter`) | Pendiente de decisión: paneles del mapa al 88 %, navbar al 70 % y `glass.ts`. Toca el tema; no se cambia sin aprobación del dueño. |
| Movimiento de la tarjeta de obra del mapa | Pendiente de verificar en navegador: sin API key de Google Maps no abre. |
| Línea duplicada de `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` en el `.env` de la raíz | La borra el dueño. |
| Restricción de claves por referente HTTP en Google Cloud | La hace el dueño: limitar la clave de Maps y la de Firebase a `gyacompany.com` y `localhost`. |
| Etiquetas internas "ADMIN GYA" y "Administrador GYA" | Decide el dueño si se cambian por el nombre completo o se dejan. |
| Tests de reglas de Firestore y de `storage.rules` en CI                                                                           | Pendiente. Requiere Java y firebase-tools en el runner.    |
| Job de Playwright en CI                                                                                                           | Pendiente, opcional (nightly o manual).                    |
| Validar curvas con el MCP `motion` y `nav-back` (Lote 2)                                                                          | Pendiente.                                                 |
| Pedido de compra desde el dashboard                                                                                               | Fase posterior. Documento con proveedor, producto, medidas, cantidad y fecha de pedido. Sin precio de compra (decisión del dueño, spec del cotizador §11 pregunta 9). |
| Otros sistemas de ventana y categorías en el cotizador                                                                            | Fase posterior, después del cotizador de ventana Nova.     |
| `entities/quote` depende de `entities/window` (`SystemType`) | **Cerrado 2026-12-19.** Revisado: no hay ciclo `lib` ↔ `model`. La dependencia es solo de tipos y va en una sola dirección; no se mueve código. |
| Tipos del tema de Chakra (`chakra typegen`) | **Resuelto 2026-12-19.** Los casts `as never` del catálogo se quitaron tras regenerar tipos. |
| Tokens de ancho de borde en el tema y `surface.card` translúcido en modo oscuro | Pendiente, requiere aprobación: toca el tema de todo el sitio. Hallazgo de la auditoría MD3 del cotizador. |

### Nivel 5. Complejo (requiere aprobación explícita)

| Ítem                                                    | Estado                                                                      |
| ------------------------------------------------------- | --------------------------------------------------------------------------- |
| Lote 5: tokens MD3 en el tema (~83 archivos)            | **Bloqueado por Parte 2 (P12).**                                            |
| Variantes aprobadas a las recetas reales (~83 archivos) | **Bloqueado por Parte 2 (P12).**                                            |
| Hoja A4 con la marca                                    | Bloqueado: espera el lote de páginas aprobado (P12).                        |
| Endurecer `contadores` y `presupuestos_solicitados`     | **Bloqueado por Parte 2 (P7).** Toca `firestore.rules` y `apps/functions/`. |
| Alinear `pricing.ts` con el catálogo (Serie 35 y 62)    | **Bloqueado por Parte 2 (P10 y P21).**                                      |

---

## PARTE 2: Decisiones del dueño

> Responde en la línea **Respuesta:** de cada pregunta. Si no sabes, escribe "no sé" y lo dejo como está. El ejemplo sirve de guía, no es una respuesta.

### Seguridad

**P1. ¿Ya rotaste `RESEND_API_KEY` y `RECAPTCHA_SECRET_KEY`?**
_Ejemplo: "Sí, rotadas el 12/11 y actualizadas en el entorno de producción."_
**Respuesta:** no, como no se termina el proyecto todavia ,una vez terminado se va a generar nuevas api key

**P2. ¿`isAdmin()` en `firestore.rules` debe dejar de dar admin a cualquier correo `@gyacompany.com` verificado?**
_Ejemplo: "Sí, solo admin los usuarios con `users/{uid}.role = 'admin'`."_
**Respuesta:** el dueño del proyecto es luis.j.cueva@gmail.com y la empresa es acueva@gyacompany.com y un tercero que es de prueba admin@gyacompany.com, los 3 correos son validos para trabajar , usar admin@gyacompany.com para testing prueba de ux , prueba ui ,

**P3. ¿Cuál es la cuenta del responsable que debe tener `role = 'admin'` en Firestore?**
_Ejemplo: "La cuenta `correo-del-responsable@dominio.com`." (escribe el correo real solo si quieres)_
**Respuesta:** de momento que sea admin@gyacompany.com pero puede cambiar

**P4. ¿Qué dominios deben poder usar la API key web de Firebase?**
_Ejemplo: "`gyacompany.com`, `_.web.app`y`localhost` para pruebas."\*
**Respuesta:** gyacompany.com y localhost

**P5. ¿Qué es el commit `f28b102` (`firebase.json`, congelado)?**
_Ejemplo: "Lo hizo [un colaborador] para la redirección de blog; es válido." o "No lo reconozco: revertir."_
**Respuesta:** no se que es, aplicar segun tu recomendacion , pero eso es de firebase estamos trabajo en CRM , para editar servicio y proyectos de manera onlineen tiempo real , casi al final se hara un presupuesto o arma cotizaciones ,

**P6. ¿Autorizas desplegar las reglas validadas en el emulador (`presupuestos_solicitados`, `contadores`, `users`, `clientes`)?**
_Ejemplo: "Sí, desplegar después de probar en staging."_
**Respuesta:** puedes usar emulador antes de hacer algun deploy en firebase

**P7. ¿Autorizas endurecer `contadores` y `presupuestos_solicitados` (App Check, correlativo sin huecos)? Toca `firestore.rules` y `apps/functions/`.**
_Ejemplo: "Sí, con App Check. Los huecos en el correlativo no me preocupan."_
**Respuesta:** dejalo en stand by , ahora la prioridad es CRUD CRM de editar servicios y proyecto como si fuera un wordspress ,que logeado en modo admin [luis.j.cueva@gmail.com,acueva@gyacompany.com,admin@gyacompany.com] pueda editar tener todos los permisos y los cliente no , los cliente no debe tener acceso al dashboar , solo a crear un cotizacion desde el celuar o web

### Contenido y SEO

**P8. ¿La URL del blog con slug "antiruido" fue pública alguna vez?**
_Ejemplo: "Sí, era un artículo; crear redirección a `/blog/ventanas-antirruido`." o "No, nunca existió."_
**Respuesta:** se pido a un agenten crear varios blog apartir del conocmiento obtener de un carperta pero no se si temrino de educarse

**P9. ¿Los precios que se muestran al cliente incluyen IGV?**
_Ejemplo: "Sí, el precio final ya incluye IGV; el calculador debe mostrar el desglose sin sumarlo otra vez."_
**Respuesta:** ahora que lo pienso debe ser con subtotal igv total , tambein agregar el 5% adicional del total si es pago con tarejta de credito o debito

**P10. ¿Apruebas el catálogo propuesto en `docs/07-datos/catalogo/CATALOGO.md` (13 servicios)?**
_Ejemplo: "Aprobado con cambios: quitar el servicio de techos; los 3 nuevos (espejos, frenos hidráulicos, mantenimiento) sí."_
**Respuesta:** se debe agregar de los 3 nuevos (espejos, frenos hidráulicos, mantenimiento) ,ya que como sera hara un CRM el admin o usario de la emrpesa debe editar corregir el nombre o imagen o subir o editar o quitar imagens del album(gallery)

**P11. ¿Apruebas misión, visión, valores y logo horizontal propuestos en el manual?**
_Ejemplo: "Apruebo misión y valores; el logo horizontal se queda como está."_
**Respuesta:** Apruebo misión y valores; el logo horizontal se queda como está.

**P12. ¿Apruebas el cambio de tokens MD3 y de variantes (~83 archivos) en lotes separados, después de revisar `/design-system`?**
_Ejemplo: "Sí, en un lote aparte primero los botones y después los campos."_
**Respuesta:** a mi me gusta mucho MD3 , he estado iterando contigo design-system pero falla mucho por eso te mande a estudiar MD3 para corregir el diseno de componente los espacio los alinamiento como debe ser un boton , los tamaños de los botnes los anchos de los card pero aplicando los colores de la empresa , respteanto la tipograis , respentado ese diseno mimalsita de la empresa ,

**P13. ¿Las cotizaciones en PDF deben llevar la marca (membrete, datos bancarios, plazo y validez)?**
_Ejemplo: "Sí, con cuenta bancaria en el pie y validez de 15 días."_
**Respuesta:** Sí, con cuenta bancaria en el pie. _Vigencia reemplazada: hoy son **24 horas** (ADR 0010, 2026-12-16; AGENTS.md §3)._

### Diseño y navegación

**P14. ¿Apruebas la barra de escritorio con 4 enlaces (Inicio, Servicios, Proyectos, Ubicación) y Contacto, Mi cuenta y legal en el footer?**
_Ejemplo: "Sí, la barra queda así; Mi cuenta solo en el footer."_
**Respuesta:** Sí, la barra queda así; Mi cuenta solo en el footer.
**Actualización 2026-12-19:** el dueño decidió dejar apagada la barra de escritorio (`SHOW_DESKTOP_NAV=false`). Esta respuesta queda pendiente de actualizar.

**P15. ¿Apruebas cambiar el color del chip de `/contacto` para llegar a contraste 4,5:1 (hoy 2,77:1)?**
_Ejemplo: "Sí, usar el color de texto más oscuro del tema."_
**Respuesta:** Sí, usar el color de texto más oscuro del tema.

**P16. ¿Apruebas una escala única de h1 y un texto mínimo de 14 px?**
_Ejemplo: "Sí, h1 máximo 36 px en móvil; ningún texto por debajo de 14 px."_
**Respuesta:** no se si se contradice con el MD3 , usar usar mas o aplicar lo que dice MD3

**P17. ¿Llevamos el movimiento cinematográfico a servicios, proyectos, blog, tienda y contacto?**
_Ejemplo: "No, solo en la home. En las demás, transiciones simples."_
**Respuesta:** si a todos , debe exisitr similutd y coherencia

**P18. En móvil, ¿la barra inferior de 3 a 5 destinos reemplaza al menú o lo complementa?**
_Ejemplo: "Complementa: Inicio, Servicios, Contacto y WhatsApp abajo; el menú sigue arriba a la derecha."_
**Respuesta:** no , deja como esta ahora el diseño de menu en movil

### Presupuesto y producto

**P19. ¿Cómo se cobra cada partida: por medida, por unidad o por servicio?**
_Ejemplo: "Vidrios por m², mamparas por unidad, instalación por servicio."_
**Respuesta:** DEJO EN PENDEINT TENGOQUE ARMA LOS CALCULO O PASARTE

**P20. ¿Cuál es el precio real de cada servicio y sistema?**
\*Ejemplo: "[Serie X]: S/ [precio] por [unidad], con/sin IGV." (no hay precios aún: el catálogo bloquea esto; no se inventan)
**Respuesta:** DEJO EN PENDEINT TENGOQUE ARMA LOS CALCULO O PASARTE

**P21. ¿Los 6 sistemas de `pricing.ts` se quedan así o se alinean con el catálogo (faltan Serie 35 y 62; sobran ducha y techo)?**
_Ejemplo: "Alinear: quitar ducha y techo, agregar Serie 35 y 62."_
**Respuesta:** DEJO EN PENDEINT TENGOQUE ARMA LOS CALCULO O PASARTE

**P22. ¿El pedido sigue solo por WhatsApp o pasa a un checkout con Cloud Function?**
_Ejemplo: "Sigue por WhatsApp hasta tener volumen."_
**Respuesta:** DEJO EN PENDEINT TENGOQUE ARMA LOS CALCULO O PASARTE

**P23. ¿Se muestra públicamente el stock y el costo de `productos`?**
_Ejemplo: "No: el cliente solo ve el precio de venta."_
**Respuesta:** DEJO EN PENDEINT TENGOQUE ARMA LOS CALCULO O PASARTE

**P24. ¿Qué pasa con las Series 35 y 62 que faltan en el catálogo?**
_Ejemplo: "Agregarlas con precio por confirmar con el proveedor."_
\*\*Respuesta:DEJO EN PENDEINT TENGOQUE ARMA LOS CALCULO O PASARTE

**P25. ¿Tienes los modelos `.glb` y `.usdz` para la realidad aumentada?**
_Ejemplo: "No; descartar AR por ahora."_ o "Sí, llegan el 30/11."
**Respuesta:** "No; descartar AR por ahora." LO IDEA ES QUE el cliente puede ver un AR desde su celular y proyectarlo en su casa o lugar en lo que este pero dejalo todavia

**P26. ¿Quién sube las fotos de las obras que faltan (solo 2 o 3 proyectos tienen álbum completo)?**
_Ejemplo: "cualquiera de los 3 correos admin "_
**Respuesta:** [luis.j.cueva@gmail.com,acueva@gyacompany.com,admin@gyacompany.com]

### Observabilidad y operación

**P27. ¿Tienes cuenta de Sentry y DSN?**
_Ejemplo: "No; la creo esta semana."_ o "Sí, DSN en el entorno de producción."
**Respuesta:** No;

**P28. ¿Autorizas cambios en `apps/functions` para Sentry servidor y la auditoría inmutable de reclamos?**
_Ejemplo: "Sí, después de Sentry cliente."_
**Respuesta:** no

**P29. ¿Las alertas, uptime y BigQuery de `gcp/` ya están aplicadas en GCP?**
_Ejemplo: "No lo sé; lo reviso con el técnico." o "Sí, aplicadas en octubre."_
**Respuesta:** no

**P30. ¿Autorizas `opencode.json` con los permisos propuestos en `docs/99-archivo/opencode/PLAN-FSD-Y-AGENTES.md` §6?**
_Ejemplo: "Sí, lectura libre y comandos de build y lint sin preguntar."_
**Respuesta:** no

**P31. ¿Reactivas el despliegue desde GitHub Actions (cuenta de servicio y secretos `NEXT_PUBLIC_*`)?**
_Ejemplo: "Sí, lo configuro esta semana; hasta entonces despliego a mano."_
**Respuesta:** no

**P32. ¿Autorizas el deploy de hosting y de functions cuando esté listo?**
_Ejemplo: "Sí, hosting ahora; functions después de revisar."_
**Respuesta:** no

**P33. ¿Se completó el checklist de Google Maps (nombre, dirección y teléfono)?**
_Ejemplo: "Sí, verificado; el teléfono es el mismo en todas las fichas."_ o "No, pendiente."
**Respuesta:** no

### Dudas de seguimiento (Cerradas)

**D1. ¿Los 3 correos son los únicos admin, o cualquier `@gyacompany.com` verificado sigue siendo admin?** Hoy `isAdmin()` en `firestore.rules` acepta cualquier correo `@gyacompany.com` verificado.
_Ejemplo: "Solo esos 3 correos; ningún otro `@gyacompany.com` es admin."_
**Respuesta:** Solo esos 3 correos; ningún otro `@gyacompany.com` es admin.
**Estado:** Cerrada (aplicada en `firestore.rules` y `AuthContext.tsx`).

**D2. ¿Cada admin se identifica por su correo en una lista, o por el campo `users/{uid}.role = 'admin'` en Firestore?** El rol en Firestore permite cambiar de admin sin tocar el código (tú dijiste "puede cambiar").
_Ejemplo: "Por rol en Firestore; yo cambio el rol desde la consola."_
**Respuesta:** Por rol en Firestore; yo cambio el rol desde la consola.
**Estado:** Cerrada (el dueño asigna `role = 'admin'` en Firestore).

**D3. Realidad aumentada: ¿se descarta, o se deja para después con la idea de que el cliente proyecte el producto en su espacio?** Tu respuesta decía las dos cosas.
_Ejemplo: "Se deja en pausa; la idea sigue en pie, retomar cuando haya modelos `.glb` y `.usdz`."_
**Respuesta:** Se deja en pausa; la idea sigue en pie, retomar cuando haya modelos `.glb` y `.usdz`.
**Estado:** Cerrada (en pausa hasta contar con modelos 3D).

**D4. Blog: ¿reviso la carpeta de artículos generados por el agente y te digo cuáles están completos, o los dejas como están?**
_Ejemplo: "Revísalos y dime cuáles están incompletos; no publiques nada nuevo."_
**Respuesta:** Revísalos y dime cuáles están incompletos; no publiques nada nuevo.
**Estado:** Cerrada (Fase 1.4 audita y clasifica sin publicar).

### Otros

**P34. ¿Qué hacemos con el bug "vuelvo a Home y veo el footer"?**
_Ejemplo: "Sigue sin reproducirse; cierro el tema si no vuelve a pasar en una semana."_ o "Pasa en Android con Chrome: lo reviso."
**Respuesta:** voy a revisar una vez termines los pendientes
