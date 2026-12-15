# Preguntas para el dueño

> Responda en la línea **Respuesta:** de cada pregunta. Si no sabe, escriba "no sé" y se deja como está.
> Cada pregunta trae una **Ayuda** con opciones y un ejemplo. Los recuadros son ejemplos de cómo responder: no son respuestas ni datos de la empresa.
> Fecha: 2026-11-20. Lista de trabajo: `docs/10-planes/PENDIENTES.md`.

---

## A. Presupuestos formales (CRM)

Desbloquea: pruebas finales, PDF completo y despliegue del módulo.

**A1. ¿Los precios de `productos` están sin IGV?** (El presupuesto asume que sí y le suma 18 %.)
**Ayuda:** mire cualquier producto en `/admin/inventario` y compárelo con su factura de compra.
- "Sin IGV": el presupuesto suma 18 % encima. Así funciona hoy.
- "Con IGV": hay que cambiar el cálculo para que no lo sume dos veces.
```text
Ejemplo: "Sin IGV, todos los precios de `productos`."
```
**Respuesta:**

**A2. ¿El recargo de 5 % por tarjeta se aplica sobre el total con IGV?**
**Ayuda:** opciones.
- (a) 5 % del total con IGV (lo que usted dijo en P9: "5 % adicional del total").
- (b) 5 % del subtotal, antes del IGV.
```text
Ejemplo: "Opción (a). Solo si el cliente paga con tarjeta, y se ve como línea aparte."
```
**Respuesta:**

**A3. ¿Un presupuesto puede anularse? ¿Vence solo a los 15 días o queda abierto hasta que usted lo cierre?**
**Ayuda:** hoy los estados son borrador → enviado → aprobado | rechazado.
```text
Ejemplo: "Sí, se puede anular con un motivo. Vence a los 15 días y pasa a 'vencido' solo."
Ejemplo: "No hay anulación; solo rechazado. No vence solo."
```
**Respuesta:**

**A4. Condiciones que debe llevar el PDF** (hoy no las incluye):
**Ayuda:** solo escriba lo que sea real; lo que no sepa, deje "no sé" y el PDF llevará un marcador visible.
- Forma de pago (adelanto y saldo).
```text
Ejemplo: "50 % al aprobar y 50 % al terminar la instalación."
```
- Cuentas que se muestran (BBVA, Yape, Plin).
```text
Ejemplo: "BBVA y Yape; Plin no."
```
- Plazo de entrega e instalación.
```text
Ejemplo: "Desde X días hábiles tras el adelanto, según el sistema."
```
- Garantía (qué cubre y por cuánto tiempo).
```text
Ejemplo: "Cubre instalación X meses; no cubre vidrio roto por golpe."
```
**Respuesta:**

**A5. `productos` es de lectura pública e incluye `costPrice`. ¿Autoriza mover el costo a una colección solo admin?** Toca `firestore.rules` y el inventario del panel.
**Ayuda:** hoy cualquiera con las herramientas del navegador podría leer el costo de compra de sus productos.
- Recomendado: "Sí, mover el costo a una colección solo admin."
- No: "Se deja así por ahora." (el riesgo sigue).
**Respuesta:**

**A6. ¿Autoriza probar el módulo en el emulador de Firebase?** Hace falta instalar `firebase-tools` y Java en este equipo.
**Ayuda:** es la prueba que falta antes de desplegar el CRM. No toca producción.
```text
Ejemplo: "Sí, instala lo necesario y prueba."
Ejemplo: "No instale nada; lo pruebo yo."
```
**Respuesta:**

---

## B. Servicios y blog

Desbloquea: publicar los 13 servicios y los 16 artículos.

**B1. Los 2 `[POR CONFIRMAR]` de `docs/09-seo-y-contenido/contenido/servicios/REVISION.md`** (precios de espejos, frenos hidráulicos y mantenimiento; plazos de entrega; garantías por escrito).
**Ayuda:** abra ese archivo y busque `[POR CONFIRMAR]`. Puede responder allí mismo o aquí.
```text
Ejemplo: "Plazo de espejos: X días hábiles. Frenos: precio por unidad instalada S/ X. Mantenimiento: sin precio fijo, se cotiza por visita."
```
**Respuesta:**

**B2. Espejos: ¿cuál es el costo y el flete por m²?** Hoy solo hay una nota técnica.
**Ayuda:** use el precio de su proveedor más su margen. El sitio dirá "Precio a definir" hasta que lo confirme.
```text
Ejemplo: "Costo S/ X por m²; flete S/ Y por m² o por viaje; el cliente ve solo el precio de venta."
```
**Respuesta:**

**B3. ¿Quién sube las fotos reales de espejos, frenos hidráulicos y mantenimiento?** Hoy son placeholders. Se suben desde `/admin/servicios`.
**Ayuda:** cualquiera de los 3 correos admin puede hacerlo.
```text
Ejemplo: "Las subo yo esta semana." / "Todavía no tengo fotos; déjelas con placeholder."
```
**Respuesta:**

**B4. ¿Autoriza escribir en producción estos dos scripts?**
- `node scripts/apply-service-catalog.mjs --apply --prod`
- `node scripts/migrate-blog-to-firestore.mjs --apply --prod`
**Ayuda:** escriben en su base de datos real: crean los 13 servicios y mueven los 16 artículos a Firestore. Conviene tener respondidas B1 y B2 antes.
```text
Ejemplo: "Sí, ambos, cuando termine la revisión visual." / "No, todavía no."
```
**Respuesta:**

**B5. Espejos: el texto corto dice "3, 4 y 6 mm" y el largo dice "2, 3 y 4 mm (6 mm para paños > 2.00 m)".** ¿Cuál es el catálogo real de espesores? Además, "Retroiluminado LED" aparece como sistema: ¿se ofrece o se quita?
**Ayuda:** confirme con la ficha de su proveedor de espejos.
```text
Ejemplo: "Espesores reales: 3, 4 y 6 mm. El retroiluminado LED se quita hasta tener proveedor."
```
**Respuesta:**

**B6. "Mis presupuestos" en `/mi-cuenta`:** hoy esa ruta solo muestra el login. Para que el cliente vea sus cotizaciones hay que cambiar `firestore.rules` (leer solo las suyas) y guardar su `uid` en cada cotización. ¿Lo autoriza?
**Ayuda:** hoy el cliente cotiza sin crear cuenta y usted dijo que los clientes no ven el dashboard.
```text
Ejemplo: "Sí, el cliente con sesión ve solo sus cotizaciones."
Ejemplo: "No, el cliente solo cotiza; se descarta."
```
**Respuesta:**

---

## C. Proveedores y pedido de compra

Desbloquea: el dashboard de proveedores.

**C1. Responder `docs/07-datos/dashboard-proveedores/entrevista.md`** (líneas **Respuesta:**). Está sin contestar.
**Ayuda:** son preguntas sobre cómo hace hoy el pedido a Corrales, Eduhg, HPD Glass y Favitem. Responda en ese archivo; aquí solo diga si ya lo hizo.
```text
Ejemplo: "Ya lo respondí." / "Lo respondo mañana."
```
**Respuesta:**

**C2. Favitem no trae productos en la API. ¿Se carga a mano o se deja fuera por ahora?**
**Ayuda:** hoy hay 435 registros sin precio en total.
```text
Ejemplo: "Se deja fuera hasta tener su catálogo." / "Cárguelos a mano desde este PDF: ..."
```
**Respuesta:**

---

## D. Cotizador: precios

Desbloquea: quitar "Precio a definir" y activar `ventana_acustica` y `ventana_pvc_abatible`.

**D1. Precio, unidad (m², unidad o servicio) y si incluye IGV, para cada sistema pendiente.** Sin esto no se inventa nada.
**Ayuda:** use esta forma por cada sistema.
```text
Ejemplo: "ventana_pvc_abatible: S/ X por m², sin IGV." / "ventana_acustica: S/ X por m², con IGV."
```
**Respuesta:**

**D2. ¿Qué porcentaje de antirruido (acústica) se cobra?**
**Ayuda:** es el recargo sobre el precio base por el vidrio o perfil acústico.
```text
Ejemplo: "X % sobre el precio base." / "No es un porcentaje; es un precio aparte por m²."
```
**Respuesta:**

---

## E. Diseño

**E1. Escala de h1 y texto mínimo: ¿se aplica lo que diga MD3 aunque dé menos de 14 px?** (P16.)
**Ayuda:** MD3 y su regla de "14 px mínimo" pueden chocar en etiquetas pequeñas.
- Recomendado: "Manda MD3 para títulos; el cuerpo de texto nunca baja de 14 px."
- Alternativa: "MD3 manda en todo, sin excepciones."
**Respuesta:**

**E2. ¿Autoriza el lote de tokens MD3 en el tema (~83 archivos), en un lote aparte?** (P12.)
**Ayuda:** cambia el aspecto de todo el sitio. Se haría en una rama aparte, con revisión en `/design-system` antes de publicar.
```text
Ejemplo: "Sí, primero botones, luego campos y tarjetas." / "No, primero termine el CRM."
```
**Respuesta:**

---

## F. Código y CI

**F1. ¿Autoriza renombrar ~19 archivos kebab-case a camelCase (`close-button.tsx`, `nav-items.ts`, `cart-engine.ts`…)?** Cambia muchos imports. Se haría en una rama aparte.
**Ayuda:** es orden interno; el cliente no ve ninguna diferencia.
```text
Ejemplo: "Sí, en rama aparte." / "No, no vale el riesgo ahora."
```
**Respuesta:**

**F2. ¿Agregamos al CI las pruebas de reglas de Firestore y un job de Playwright (nocturno o manual)?** Pide Java y `firebase-tools` en el runner.
**Ayuda:** usted dijo "no" a reactivar los deploys por GitHub Actions (P31). Esto sería solo pruebas, sin despliegue.
```text
Ejemplo: "Sí, solo manual." / "No, déjelo como está."
```
**Respuesta:**

---

## G. Despliegue

**G1. Cuando todo lo anterior esté listo, ¿autoriza desplegar en este orden: functions → claims admin en producción → hosting → reglas?**
**Ayuda:** hoy dijo "no" a desplegar (P32). Si sigue siendo no, escriba "no".
```text
Ejemplo: "No, avíseme cuando esté todo probado y yo decido." / "Sí, solo después de probar en el emulador."
```
**Respuesta:**
