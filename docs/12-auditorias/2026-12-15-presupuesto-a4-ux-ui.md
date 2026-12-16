# Auditoría UX/UI, Criterios de Aceptación y Prompt de Diseño — Presupuesto A4 y Planos 2D

Estado: vigente · Fecha: 2026-12-15 · Rama: `feat/editor-hoja-a4` · Fuentes: `apps/web/DESIGN.md`, ADR 0005, ADR 0006, ADR 0009, verificación en Chrome MCP (`PRES-0008` a `PRES-0013`).

---

## 1. Resumen de auditoría (Agentes UX y UI)

Se auditaron las capturas reales del editor (`/admin/presupuestos/editor`), el detalle (`/admin/presupuestos/ver`) y los PDF exportados desde Chrome con las 8 aperturas (`corrediza2`, `corrediza3`, `corrediza4`, `fija`, `fijo_corrediza`, `proyectante`, `batiente`, `ducha`).

### Hallazgos UX y estado

| ID | Severidad | Hallazgo | Estado |
| --- | :---: | --- | :---: |
| **UX-P01** | Alta | `<Texto rows={2} resize="none" />` recortaba descripciones de más de 2 líneas en el editor. | ✅ Resuelto (auto-expansión vertical) |
| **UX-P02** | Alta | `Campo` (`minH="8"`) y Validez (`minH="6"`) bajo el mínimo táctil de 44 px. | ✅ Resuelto (`minH="11"` en todos los campos) |
| **UX-P03** | Media | En móvil (`base`), Cantidad y P. Unit. no mostraban etiqueta visible al ocultarse la cabecera. | ✅ Resuelto (micro-etiquetas visibles en `base`) |
| **UX-P04** | Media | Botón de plano 2D colapsado no resumía las medidas cargadas en el editor. | ✅ Resuelto (muestra `ancho × alto m` solo en editor) |
| **UX-P05** | Media | Cajetín de plano 2D solo mostraba `ÍTEM NN` y apertura sin título de referencia. | ✅ Resuelto (título sanitizado con `sinMedidas`) |
| **UX-P06** | Baja | Panel superior de detalle usa `formatSoles` (`S/ 12 555,20`) vs. hoja A4 (`S/ 12,555.20`). | Abierto (baja prioridad) |

### Hallazgos UI y reglas de `DESIGN.md`

| ID | Severidad | Hallazgo | Estado |
| --- | :---: | --- | :---: |
| **UI-P01** | Alta | Rótulos pequeños (`PRESUPUESTO`, `LÁMINA DE PLANOS 2D`) usaban `#FF5A5F` (2.89–3.05:1) incumpliendo *Large-Text Coral Rule*, y la franja bicolor incumplía *One Coral Rule*. | ✅ Resuelto (`brand.coralText` `#BA2A31` 6.06:1 + franja 100 % marino) |
| **UI-P02** | Alta | Recorte de `<Texto>` en descripciones largas. | ✅ Resuelto (mismo fix que `UX-P01`) |
| **UI-P03** | Media | SVG de `BudgetSheet.tsx` sin `fontVariantNumeric: "tabular-nums"` (*Tabular Money Rule*). | ✅ Resuelto |
| **UI-P04** | Media | Símbolo CAD de cristal en `ducha` se cruzaba con diagonal discontinua; cota vertical sin `" m"`. | ✅ Resuelto (cristal en esquina derecha en `ducha` + `" m"` + tamaño 7.5) |
| **UI-P05** | Media | Barras laterales de acento sobresalían sobre esquinas `rx: 2`; Firmas podían quedar huérfanas. | ✅ Resuelto (barras inscritas con `rx` + `need(condH + 26)`) |
| **UI-P06** | Baja | `splitDesc` dejaba especificaciones en minúscula inicial; etiquetas en `6.5 pt`. | ✅ Resuelto (capitalización + mínimo `7 pt`) |

---

## 2. Criterios de Aceptación (Presupuesto A4 + Planos 2D + PDF)

### Negocio y privacidad
- **AC-01:** Ninguna salida visible al cliente (Hoja A4 web, PDF impreso, PDF archivado, WhatsApp) muestra medidas reales ni cotas (`sinMedidas` + `vanoEsquema` + `conMedidas = false`).
- **AC-02:** El editor interno sí muestra y guarda medidas reales con cotas arquitectónicas (`data-noprint`).
- **AC-03:** Datos del cliente en el editor limitados a 4 campos opcionales (Nombre o razón social, DNI o RUC, Teléfono, Dirección de obra); pueden quedar en blanco.
- **AC-04:** Trato de **usted**, razón social literal `"Glass & Aluminum Company S.A.C."` y ortografía (`"antirruido"`, `"vidrio y aluminio"`).

### Planos 2D arquitectónicos
- **AC-05:** Dibujo 2D en elevación CAD: doble línea de marco/hoja en marino `#0B1F4B`, cristal blanco limpio y símbolo técnico de cristal sin cruces con trazos de apertura.
- **AC-06:** Simbología exacta: **`F`** centrada en paños fijos, flechas horizontales (`←` / `→`) en corredizas y líneas discontinuas en proyectante, batiente y puerta de ducha.
- **AC-07:** Máximo **6 planos por página (`2 × 3`)**, con leyenda arquitectónica y cajetín inferior con `ÍTEM NN`, apertura y título sanitizado; cero solapamiento con el pie de página.

### Diseño editorial, Marca v2 y PDF
- **AC-08:** Cumple `DESIGN.md`: *One Coral Rule* (coral `#FF5A5F` solo en el logo), *Large-Text Coral Rule* (`brand.coralText` `#BA2A31` en etiquetas rojas pequeñas ≥ 4.5:1), *Tabular Money Rule* (`tabular-nums` + unidades) y tipografía Lora + Inter.
- **AC-09:** El PDF generado tiene el número exacto de páginas (sin página en blanco final), sin cabeceras de tabla fantasma y sin líneas vacías en condiciones.

### UX y accesibilidad del editor
- **AC-10:** Descripciones y notas auto-expandibles sin recorte ni scroll interno.
- **AC-11:** Controles interactivos (inputs, selects, botones) con tamaño táctil ≥ 44 px (`minH="11"`).

---

## 3. Prompt de Diseño Reutilizable (Presupuesto A4 + Planos 2D)

```markdown
### Contexto
Glass & Aluminum Company S.A.C. (La Molina, Lima — vidriería y carpintería de aluminio arquitectónico).
Design System ("El Plano de Obra", apps/web/DESIGN.md, ADR 0005/0006/0009): marino #0B1F4B, coral #FF5A5F
(máximo una vez por bloque: logo), coralText #BA2A31 (texto pequeño accesible >= 4.5:1), azul hielo #DCEBF5,
superficie #F7F9FB; Lora 700 (títulos) e Inter con tabular-nums (datos). El presupuesto A4 se edita en
/admin/presupuestos/editor y se exporta a PDF desde /admin/presupuestos/ver (SVG 210×297 mm + window.print)
compartiendo primitivas 2D con pdfkit en @gya/shared/lib/vano-dibujo.ts.

### Usuario
- Primario (editor): Vendedor o administrador con sesión iniciada que arma presupuestos rápidos en escritorio o tablet/móvil.
- Secundario (cliente): Familia, arquitecto o constructora (La Molina, Surco, San Borja, San Isidro, Miraflores) que recibe el PDF por WhatsApp o correo.

### Flujo
1. Abrir /admin/presupuestos/editor y escribir sobre la hoja A4 (4 campos opcionales de cliente, ítems, cantidades, precios, notas y condiciones).
2. En cada ítem con vano, abrir el panel interno de medidas y plano 2D, seleccionar apertura e ingresar ancho y alto en metros viendo el plano CAD con cotas.
3. Guardar borrador → revisar hoja A4 y lámina de planos 2D en /admin/presupuestos/ver → imprimir/guardar PDF o copiar resumen de WhatsApp.

### Tareas
- Mantener jerarquía editorial arquitectónica limpia (sin aspecto robótico ni de formulario plano).
- Dibujar planos 2D CAD en elevación (doble línea, F en fijos, flechas en corredizas, discontinuas en batiente/proyectante/ducha).
- Garantizar paginación exacta (máx. 6 planos/página, sin solapamientos, sin cabeceras fantasma, sin hoja en blanco final).
- Cumplir contraste WCAG AA y targets táctiles >= 44 px.

### Restricciones
- PRIVACIDAD DE MEDIDAS: nunca mostrar medidas ni cotas en hoja del cliente, PDF ni WhatsApp (solo en el editor).
- No incluir fotos/renders en la hoja del presupuesto (catálogo de fotos se envía aparte si el cliente lo pide).
- Solo tokens Chakra v3 (cero hex sueltos en componentes) y primitivas compatibles con pdfkit (rect, line, text) + pnpm run shared:sync.
- Trato de usted; ortografía "antirruido" y "vidrio y aluminio". No tocar lógica de Cloud Functions ni desplegar sin autorización.

### Resultado
- Archivos actualizados en vano-dibujo.ts, sheetLayout.ts, BudgetSheet.tsx y EditableBudgetSheet.tsx.
- PDFs de prueba verificados visualmente en Chrome MCP + validación verde de shared:sync, typecheck, lint, tests de functions y build.
```
