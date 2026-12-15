# 01 · Arquitectura y calidad de código

Fecha: 30/11/2026 · Rama `docs/auditoria-prompts` · Commit `ee155878`

## Parte 1: para el dueño y el supervisor

**Semáforo: ámbar.** La base está bien armada y compila sin errores. La deuda está en documentación desactualizada, piezas demasiado grandes y restos que nadie usa.

### Problemas principales
1. **Si falla la lectura de la base de datos al publicar, el sitio se genera igual, sin ese contenido.** Podría publicarse sin páginas de servicios o proyectos y sin que el proceso marque error.
2. **El manual técnico de la arquitectura describe un proyecto que ya no es este.** Un programador nuevo trabajaría con datos falsos.
3. **Varias pantallas concentran demasiado en un solo archivo.** Cada cambio cuesta más y es más fácil romper algo.
4. **Hay código que nadie usa**, incluida una versión anterior de partes del cotizador. Confunde al corregir.
5. **El sitio publicado incluye 8 páginas de pruebas internas.** Piden no aparecer en buscadores, pero cualquiera con la dirección puede abrirlas.

### Qué está bien
- La separación por capas se respeta: no encontré ninguna dependencia prohibida.
- Compilación, verificación de tipos y revisión automática pasan sin errores.
- Casi no hay atajos de tipado: 3 casos de `any`, los tres en componentes base, y ninguna instrucción para ignorar errores de tipos.

### Decisiones del dueño
- ¿Se retiran las páginas de pruebas del sitio publicado y se conserva `/design-system` solo en desarrollo?
- ¿Se necesita todavía el generador de imágenes (`/imagen-generator`)?
- Si la base de datos no responde al publicar, ¿se debe detener la publicación?

## Parte 2: para el programador

### Lista de revisión

| # | Punto | Estado | Evidencia |
|---|---|---|---|
| 1 | Build, typecheck y lint | Cumple | Los tres terminan sin errores ni advertencias de lint. Ver ARQ-01 |
| 2 | Lint de functions | Cumple | `pnpm --filter @gya/functions lint` sin salida de errores |
| 3 | Fronteras entre capas | Cumple | Análisis de imports (alias, relativos y dinámicos) en 530 archivos: 0 hacia arriba, 0 entre features, 0 entre pantallas. Hay 7 imports entre entidades, que ninguna regla prohíbe |
| 4 | `src/app` solo enruta | Parcial | `app/contacto/ContactPageClient.tsx` importa hooks y componentes y compone la pantalla dentro de `app` |
| 5 | Responsabilidad por capa | Parcial | ARQ-06 |
| 6 | API pública (`index.ts`) | No cumple | Ninguna de las 12 features tiene `index.ts`; 188 imports entran a rutas internas (ARQ-09) |
| 7 | Documentación fiel | No cumple | ARQ-02 |
| 8 | Nombres | Parcial | ARQ-08 |
| 9 | TypeScript y validación | Parcial | `strict: true`; ARQ-07 |
| 10 | DRY | Parcial | ARQ-04. No hice detección exhaustiva de bloques clonados |
| 11 | SOLID | Parcial | ARQ-03, ARQ-06 |
| 12 | Patrones | Cumple | Repositorios en `entities/*/api`, guardas en functions y `useAsyncResource` reutilizable |
| 13 | Tamaño y complejidad | No cumple | ARQ-03 |
| 14 | Prácticas de React | Parcial | ARQ-10. `react-doctor` no se ejecutó |
| 15 | Errores y registro | Parcial | Solo 2 `console.error` (logger y validación de entorno); ARQ-01, ARQ-11 |
| 16 | Código muerto y laboratorios | No cumple | ARQ-04, ARQ-05 |

### Hallazgos

| ID | Sev. | Esf. | Problema y evidencia | Corrección propuesta | Cómo comprobarla |
|---|---|---|---|---|---|
| ARQ-01 | P1 | S | `shared/api/firebase/publicRest.ts:7-9` y el `catch` de `readCollection` devuelven `[]` si Firestore falla. El build no se rompe; un deploy podría salir sin rutas de detalle ni su SEO | En CI y deploy, fallar si servicios o proyectos vuelven vacíos | Compilar con Firestore inaccesible: debe fallar |
| ARQ-02 | P1 | S | `docs/03-arquitectura/ARQUITECTURA.md` dice que no existe `entities/`, que el carrito usa Zustand (no está instalado; ver `features/tienda/useCartStore.ts:22`), que existen `features/products` y `features/projects`, que `/servicios` y `/proyectos` fueron eliminadas y que las reglas no están desplegadas (esto último no lo verifiqué). `screens/README.md` omite `entities` | Reescribir a partir del código actual | Cada carpeta y ruta citada existe |
| ARQ-03 | P2 | L | 48 de 530 archivos superan 250 líneas y 8 superan 500, de 59.357 líneas totales. Los componentes `ServiceHeroStage` (726 líneas el archivo, desde la línea 86 un solo componente) y `BlogPostFormModal` (511) mezclan estado, reglas y presentación. `useState` por archivo: `ServiceFormModal` 13, `BlogPostFormModal` 12, `LoginScreen` 11, `PresupuestoWizardScreen` y `BlogAdminScreen` 10. Parte del tamaño es dato (`serviceSystemPrompts.ts`, `systemsAluminio.ts`) | Extraer hooks y subcomponentes, empezando por las pantallas públicas | Ningún componente público supera 250 líneas |
| ARQ-04 | P2 | S | Sin ruta de importación desde `app/`: `features/presupuesto/components/QuickCustomerForm.tsx`, `features/admin/components/form/FormModalShell.tsx`, los archivos de `screens/Presupuesto/presupuesto/` (`CustomerPanel`, `LoginRequired`, `QuoteLinesPanel`, `QuoteSuccess`, `QuoteSummaryCard`, `types`) y `entities/service/api/seedServices.ts`. No aparecen en `src` ni `tests`. `features/presupuesto/components/Window2DPreview.tsx` es solo un reexport. `imageLoader.ts` salió en el análisis, pero lo usa `next.config.mjs` | Confirmar y eliminar | typecheck y build pasan sin ellos |
| ARQ-05 | P2 | S | `out/` contiene `design-system`, `design-system-2`, `design-system-ubicacion`, `navbarmobil-1` a `4` e `imagen-generator`, todos con `index: false` | Excluirlos del build de producción | No aparecen en `out/` |
| ARQ-06 | P2 | M | Acceso directo a Firebase fuera de repositorios: `screens/Admin/budgets/WebRequestsPanel.tsx:12`, `features/admin/components/ImageUploadZone.tsx`, `AlbumGalleryUploader.tsx`, `features/presupuesto/services/quoteService.ts`, `entities/supplier/ui/SupplierProductImage.tsx` (`AuthContext` es un caso razonable) | Mover a `entities/*/api` | Ninguna pantalla ni componente importa el SDK |
| ARQ-07 | P2 | M | Lecturas con aserción de tipo sin validar: 7 casos de `.data() as …`, entre ellos `entities/system/api/systemsRepository.ts:48,88,130` y `WebRequestsPanel.tsx:45`. En las búsquedas, `systems`, `clients` y `supplier` no usan Zod | Validar con esquemas, como ya hacen servicios y productos | Un documento incompleto se omite sin romper la vista |
| ARQ-08 | P3 | M | `shared/ui` usa `kebab-case` (convención de los snippets de Chakra) y el resto PascalCase y camelCase; también hay `kebab-case` en `features` (30 archivos en total fuera de `app/`). Dominio mezclado: `presupuesto`, `budget` y `quote` | Escribir la regla en `AGENTS.md` y aplicarla al tocar cada archivo | Regla documentada |
| ARQ-09 | P3 | L | Las features no declaran API pública | Adoptar `index.ts` donde haya consumo externo, o documentar que no se usa | Regla documentada |
| ARQ-10 | P2 | S | `PresupuestoWizardScreen.tsx` copia el perfil a estado en un efecto (`if (profile?.fullName) setCustomerName(...)`), por lo que un cambio de perfil puede pisar lo escrito. Hay 16 líneas con `key={índice}` en todo `src` (varias en editores de listas del admin: `SystemSheetsEditor.tsx:290`, `SpecsEditor.tsx:58`, `FaqsEditor.tsx:62`) | Inicializar solo si el campo está vacío; claves estables en listas editables | Escribir antes de que cargue el perfil no pierde datos |
| ARQ-11 | P3 | S | `quoteService.ts` documenta un "fallback de generación con prefijo seguro" que no existe: el `catch` registra y relanza. `shared/lib/analytics.ts:43,66` descarta errores | Corregir el comentario | Comentario y código coinciden |

### Mapa de la arquitectura real
`app` (enrutado) → `screens` (Admin, Auth, Blog, Home, Presupuesto, Projects, Services, SimuladorAI, Tienda y laboratorios) → `widgets` (Navbar, Footer, acciones flotantes, admin) → `features` (12) → `entities` (11, con repositorios Firestore) → `shared`. El build lee Firestore por REST (`publicRest.ts`) y el navegador vuelve a leer con el SDK (`useAsyncResource`). `apps/functions` atiende formularios y el presupuesto formal.

### 10 archivos de mayor riesgo
| Archivo | Motivo |
|---|---|
| `shared/api/firebase/publicRest.ts` | Un fallo silencioso afecta todo el SEO |
| `shared/hooks/data/useAsyncResource.ts` | Reemplaza en el navegador los datos del build |
| `features/services/components/ServiceHeroStage.tsx` | Componente público muy grande |
| `screens/Presupuesto/PresupuestoWizardScreen.tsx` | Flujo de captación con 10 estados |
| `features/presupuesto/services/quoteService.ts` | Escritura pública y correlativo |
| `features/admin/components/BlogPostFormModal.tsx` | Formulario monolítico |
| `features/admin/components/ServiceFormModal.tsx` | 13 estados |
| `screens/Auth/LoginScreen.tsx` | Acceso, 11 estados |
| `screens/Admin/budgets/WebRequestsPanel.tsx` | Firestore y datos personales dentro de la interfaz |
| `entities/system/api/systemsRepository.ts` | Publica datos sin validar la lectura |

### Cómo se midió
Script temporal de análisis de imports y búsquedas por expresión regular sobre `apps/web/src`. "Sin uso" significa inalcanzable desde `src/app` por imports estáticos o dinámicos con ruta literal. Las cifras de líneas cuentan saltos de línea.

### No verificado e incidencias
- Pruebas unitarias (32 archivos en `tests/unit`) y E2E: no se ejecutaron.
- Detección de código duplicado por bloques, exportaciones sueltas sin uso y complejidad ciclomática: no se midieron con herramientas.
- **Incumplimiento de las reglas:** al ejecutar `pnpm run build` había un servidor de desarrollo activo (PID 2452, iniciado a las 16:04); no lo comprobé antes. El hook de pre-commit también compiló con él activo. Después respondía con 200; no se detuvo.
