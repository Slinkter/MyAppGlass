Ran inspect tmp and admin presupuestos paths
Analyzed 0010-vigencia-24-horas-y-hoja-sin-nombre-del-dueno.md:L1-20
Analyzed 0009-planos-2d-y-hoja-a4-editorial.md:L1-28

Aquí tienes tu **prompt de 6 bloques** redactado, ordenado y conectado con los archivos y reglas reales del repositorio, listo para copiar y pegar:

```markdown
# Rediseño UX/UI y Mejora Integral del Generador de Presupuestos — Glass & Aluminum Company S.A.C.

Antes de escribir código, crea o coordina un **subagente especialista en Diseño Editorial UI/UX y Redacción de Proformas/Presupuestos** (usando las skills `frontend-design`, `ui-ux-pro-max`, `design-system` y `copy-vidrieria`) para auditar el diseño actual contra la referencia de Figma (`docs/06-presupuestos/diseno-hoja-figma.md` y capturas que adjunte el dueño) y definir la propuesta visual final antes de implementar.

---

## 1. Contexto

El generador de presupuestos formal actual (`/admin/presupuestos/editor` y `/admin/presupuestos/ver`) funciona técnicamente, pero presenta fallas graves de UX/UI:

- No respeta el Design System vigente (`apps/web/DESIGN.md` y `docs/02-marca/MANUAL-DE-MARCA.md`).
- Tiene desbordes de texto, mala alineación de elementos y aspecto sobrecargado.
- Aunque existe referencia en Figma, la implementación actual no logra fidelidad visual.

**Objetivo de diseño y reglas de negocio obligatorias (mandan sobre cualquier archivo histórico):**

- **Estilo:** Minimalista, limpio y editorial, con los colores de marca v2: marino `#0B1F4B`, coral `#FF5A5F` (único acento, máximo una vez por bloque), azul hielo `#DCEBF5`, y tipografía **Lora** (títulos) + **Inter** (texto, con `tabular-nums` en montos).
- **Encabezado:** Logo oficial de la empresa + título claro **`PRESUPUESTO`**.
- **Garantía unificada:** **3 meses de garantía para todo trabajo** (ignorar variaciones antiguas de 6 meses que aparezcan en el corpus histórico).
- **Vigencia fija:** **24 horas** desde la emisión (`validezDias = 1`; no editable en cada presupuesto, según `docs/04-adr/0010-vigencia-24-horas-y-hoja-sin-nombre-del-dueno.md`).
- **Términos y condiciones:** Claros, ordenados y estandarizados.
- **Firma:** Solo razón social `"GLASS & ALUMINUM COMPANY S.A.C."` (nunca nombre ni cargo del dueño).
- **Privacidad de medidas:** La hoja del cliente, el PDF y WhatsApp **nunca** muestran medidas ni cotas de vanos (solo en el editor interno, según `AGENTS.md` y ADR 0009).

---

## 2. Usuario

- **Perfil:** Vendedor (o administrador) de la empresa que genera presupuestos en campo o en oficina.
- **Dispositivos:** Debe existir una experiencia optimizada en **2 versiones adaptadas**:
  1. **Web Desktop** (laptop/monitor).
  2. **Móvil** (Android e iOS, diseño mobile-first real, sin scroll horizontal ni elementos apretados).
- **Acceso rápido:** Al iniciar sesión, el usuario debe ver de inmediato un **card o botón destacado de "Nuevo Presupuesto"** en el dashboard.
- **Meta de velocidad:** El vendedor debe poder crear y emitir un presupuesto completo en **menos de 1 minuto**.

---

## 3. Pantallas y Flujo

1. **Ingreso y Login:** El vendedor entra a la web e inicia sesión.
2. **Dashboard (`/admin`):** Acceso directo en primer plano mediante el card/botón de **Presupuesto**.
3. **Editor de Presupuesto (`/admin/presupuestos/editor`):**
   - **Datos del cliente:** Todos los campos (nombre/razón social, DNI/RUC, teléfono, dirección) son **opcionales** y pueden dejarse vacíos para emitir rápido.
   - **Metadatos automáticos:** Se asigna la **fecha del día** y el **número autoincremental (`PRES-XXXX`)** guardado de forma atómica en Firebase (`apps/functions/src/callable/presupuestos.js`).
   - **Carga de ítems:**
     - Selector con las **13 categorías de servicio** (ventanas, mamparas, puertas de ducha, etc.).
     - **Categoría `"Otros"`** habilitada para venta libre de accesorios o ítems fuera de inventario. Ejemplo real: descripción `"01 seguro de ventana color negro"`, cantidad `1`, precio unitario `S/ 5.00`.
   - **Impuestos:** El precio ingresado **incluye IGV por defecto**.
4. **Vista previa, guardado y exportación:** Revisión instantánea en tiempo real y descarga/envío inmediato.

---

## 4. Contenido Real

- **No rehacer el backend desde cero:** El generador ya guarda y calcula en Firebase; el foco es **corregir y elevar UX/UI, la redacción estructurada, la categoría `"Otros"`, la garantía fija de 3 meses y la calidad del PDF**.
- **Fuente de lenguaje y productos reales:** Revisar el corpus extraído de presupuestos históricos (2024–2026) en:
  - `C:\Users\User\Github\MyAppGlass\tmp\corpus\` (`P2024-*.txt` a `P2026-*.txt`, `corpus_stats.json`, `inventory.json`)
  - `docs/06-presupuestos/corpus/GUIA-REDACCION.md`
- Usar ese corpus como referencia de qué se vende y cómo se redactan los ítems en el rubro de vidrio y aluminio, **normalizando inconsistencias históricas** (por ejemplo, unificar siempre a 3 meses de garantía y 24 h de vigencia).

---

## 5. Fidelidad y Restricciones

- **Fidelidad estricta al Design System:** Usar exclusivamente tokens y recetas de Chakra UI v3 definidas en `apps/web/DESIGN.md` y `apps/web/src/shared/providers/theme/` (prohibido usar hex sueltos, `px` arbitrarios, `colorPalette` manual o degradados).
- **Fidelidad a Figma:** Verificar visualmente (mediante capturas/Playwright) que alineación, jerarquía tipográfica, márgenes y espaciado coincidan con la referencia de Figma antes de dar por cerrada la tarea.
- **PDF de alta calidad (vectorial, cero pixelación):**
  - El PDF actual sale con baja resolución / pixelado. Debe generarse un **PDF nítido y vectorial** (texto seleccionable, logo en alta resolución/SVG, tablas y planos 2D CAD limpios, sin cortes ni páginas en blanco al final), tanto en desktop como al descargar desde Android/iOS.
- **Arquitectura del repo:** Respetar fronteras FSD (`app > screens > widgets > features > entities > shared`), export estático (`output: 'export'`), y correr `pnpm run shared:sync` si se toca `packages/shared`, cerrando con `pnpm run typecheck && pnpm run lint && pnpm run build`.

---

## 6. Estados y Accesibilidad

- **Línea de tiempo / Estados de avance:**
  - El presupuesto gestiona el flujo operativo: **`Visita técnica` → `Presupuesto` → `Fecha de instalación` → `Entregado`** (independiente del estado comercial `borrador / enviado / aprobado / rechazado`, según ADR 0010).
  - Revisar y mejorar la línea de tiempo actual en el detalle del presupuesto (`/admin/presupuestos/ver`) para que sea clara, editable con pocos toques y cómoda tanto en desktop como en móvil.
  - Recordatorio: esta línea de tiempo se gestiona y muestra en la app/base de datos, **no** se imprime en la hoja A4 del cliente.
- **Accesibilidad (WCAG 2.1 AA):**
  - Contraste ≥ 4.5:1 en textos (usar `brand.coralText` para acentos en texto pequeño).
  - Targets táctiles ≥ 44 × 44 px en todos los botones, chips e inputs móviles.
  - Uso de `dvh` en lugar de `100vh`, navegación completa por teclado en desktop y etiquetas accesibles (`aria-label`) en controles de iconos y estados.
```

Si quieres que ajuste algún detalle (por ejemplo, indicar explícitamente la ruta de las capturas de Figma o agregar un formato específico para las cuentas bancarias/forma de pago en el pie del presupuesto), dímelo y lo afino.
