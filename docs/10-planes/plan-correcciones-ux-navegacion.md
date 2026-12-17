# Plan de Correcciones UX/UI — Auditoría de Navegación en Vivo

Estado: completado · Fecha: 2026-12-16 · Fuentes: auditoría UX en vivo sobre `http://localhost:3000` (Desktop `1280×800` y Móvil `375×812`)

## Progreso General

`[██████████] 100% (9/9 tareas completadas)`

---

## Fase 1 — Bloqueos P0 en Móvil `375 px` (Commit `340c5360`)
- [x] **T1 · QR Móvil en `/admin/presupuestos/editor`** (`SheetParts.tsx`): corregir tamaño inválido `"22"` que desbordaba `~500 px+` → `rem(88)` / `rem(104)` + `objectFit="contain"`.
- [x] **T2 · Captcha & Seguimiento en `/contacto`** (`MathCaptchaField.tsx`, `TrackingSection.tsx`): apilar pregunta matemática sobre el input en `375 px` sin truncamiento y agregar `id`/`name` al buscador.
- [x] **T3 · Botón & Contraste en `/auth`** (`LoginScreen.tsx`): permitir wrap limpio en `"Ir al Dashboard de Administración"`, contraste WCAG AA en `"Cerrar Sesión"` y `autoComplete="current-password"`.

## Fase 2 — Hallazgos P1 + P2 Clave (Commit `35fa0657`)
- [x] **T4 · Navbar fija & `#beneficios` en `/`** (`AuraDesktopNav.tsx`, `AuraNavbar.tsx`, `FeaturesSection.tsx`, `FeatureCard.tsx`): fondo sólido al scrollear, corregir `heading-order` (`h1 → h2/h3`) y quitar truncamiento `...` de las 8 tarjetas.
- [x] **T5 · Mapa `Ubicación` en `/` Móvil `375 px`** (`features/location/*`): evitar superposición entre tarjeta de sede, botón brújula y píldoras/aviso de Google Maps.
- [x] **T6 · `AdminNav`, filtros y IDs de formulario en `/admin`** (`AdminNav.tsx`, `BudgetsPanel.tsx`, `AdminHubScreen.tsx`, `EditableBudgetSheet.tsx`): wrap responsivo en `AdminNav`, chips de filtro y botones de Card #1, más `id`/`name` en todos los campos del editor.
- [x] **T7 · Accesibilidad y miniaturas en `/servicios/[slug]`** (`ServiceSpecsSection.tsx`, `ServiceHeroStage.tsx`): asociar `<label htmlFor>` en `#spec-width-cm` / `#spec-height-cm` (Agentic Browsing → `100`) y carga `eager` de miniaturas visibles en Desktop.

## Fase 3 — Re-verificación en Vivo y Cierre
- [x] **T8 · Re-auditoría en navegador real** (`Desktop 1280×800` y `Móvil 375×812`) comprobando 0 desbordes, 0 issues de consola y Lighthouse `100/100/100/100` en todas las rutas auditadas.
- [x] **T9 · Cierre documental y commit preventivo final**.

---

## Resultados Verificados (Antes vs Después)

| Ruta | Viewport | Accessibility | Best Practices | SEO | Agentic Browsing |
| :--- | :--- | :---: | :---: | :---: | :---: |
| `/` | Desktop `1280×800` | **100** *(antes 98)* | 100 | 100 | 100 |
| `/` | Móvil `375×812` | **100** *(antes 98)* | 100 | 100 | 100 |
| `/servicios/ventana` | Desktop `1280×800` | **100** *(antes 95)* | 100 | 100 | **100** *(antes 0)* |
| `/servicios/ventana` | Móvil `375×812` | **100** *(antes 94)* | 100 | 100 | **100** *(antes 0)* |
| `/auth` | Móvil `375×812` | **100** *(antes 96)* | 100 | 100 | 100 |
| `/contacto` | Desktop & Móvil | 100 | 100 | 100 | 100 |
| `/admin`, `/admin/presupuestos`, `/admin/presupuestos/editor` | Desktop & Móvil | 100 | 100 | 100 | 100 |
