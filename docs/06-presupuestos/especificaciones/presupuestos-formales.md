# Spec: Presupuestos formales (CRM, `PRES-0001`)

> Estado: **borrador para revisar** · Fecha: 2026-12-17
> Fuentes: `AGENTS.md` §3 y §5, `docs/06-presupuestos/plan-crm-presupuestos.md`, `docs/06-presupuestos/diseno-hoja-figma.md`, ADR 0007 y ADR 0010, `docs/10-planes/PENDIENTES.md` (bloque CRM y presupuestos formales), `docs/10-planes/PREGUNTAS-PENDIENTES.md` (A1–A6, D1–D7), `packages/shared/src/schemas/presupuesto-schema.ts`, `packages/shared/src/lib/presupuesto-totales.ts`, `apps/functions/src/services/presupuestoService.ts`, `apps/web/src/entities/budget/`, `apps/web/src/screens/Admin/BudgetDetailScreen.tsx`.
> Convención: **RN** = regla de negocio; **AC** = criterio de aceptación verificable. Lo que el dueño no definió queda **[PENDIENTE]** y no se inventa.

## 1. Problema

La empresa necesita emitir presupuestos formales numerados (`PRES-0001`) desde el panel: cliente, ítems, totales con IGV, estados, avance del servicio, vigencia y un PDF archivado en Storage. Hoy el código de las fases 0 a 7 está escrito en la rama principal, pero falta probarlo en el emulador, verificar la descarga del PDF contra Storage real y cerrar decisiones del dueño (IGV de productos, recargo por tarjeta, condiciones del PDF, estados definitivos).

## 2. Objetivo y alcance

**Objetivo:** emitir y dar seguimiento a presupuestos formales desde `/admin/presupuestos` y `/admin/presupuestos/editor`, con totales y correlativo calculados en Cloud Functions, y un PDF A4 archivado.

**Dentro:**

- Editor sobre la hoja A4 con cliente (4 campos opcionales), líneas (categoría, descripción, unidad, cantidad, precio), medidas y dibujo por línea, notas y condiciones.
- Guardado como borrador (alta con correlativo o edición de borrador).
- Estados: `borrador → enviado → aprobado | rechazado`.
- Etapa del servicio: visita técnica → presupuesto → fecha de instalación → entregado.
- Hoja A4 del cliente (hoja 1 + anexo de croquis), texto de WhatsApp y PDF generado por function.
- Cifras de «cotizados» por mes y estado.

**Fuera (no-objetivos):**

- Cotizador público del cliente `GYA-AAAA-XXXX` (`presupuestos_solicitados`): ver `cotizador-cliente.md`.
- Convertir un presupuesto aprobado en pedido o venta.
- Envío automático por correo.
- Descuentos.
- Los 17 estados de ADR 0007 mientras no estén los contratos de Gemini (`tipos.ts`, `openapi.yaml`, SQLite).
- Deploy sin autorización del dueño (P32 «no», G1 sin respuesta).

## 3. Usuarios y permisos

| Persona | Puede | No puede |
| --- | --- | --- |
| **Administrador** (custom claim `role: 'admin'`; cuentas autorizadas: `luis.j.cueva@gmail.com`, `acueva@gyacompany.com`, `admin@gyacompany.com`) | Crear, editar borradores, cambiar estado y etapa, generar PDF, leer presupuestos y PDFs | — |
| **Cliente** | Recibir hoja/PDF/WhatsApp (sin medidas de vanos) | Leer `presupuestos`, entrar al panel ni escribir por callable |

## 4. Historias de usuario

| ID | Historia | Prioridad |
| --- | --- | --- |
| HU-01 | Como administrador quiero crear un presupuesto desde la hoja A4 con líneas, cliente opcional y totales automáticos para cotizar a un cliente. | P0 |
| HU-02 | Como administrador quiero agregar líneas de las 13 categorías oficiales u «otros», con unidad, cantidad y precio, para reflejar exactamente lo que vendo. | P0 |
| HU-03 | Como administrador quiero describir cada vano (ancho, alto, apertura, sistema, colores) para que el anexo de croquis lo dibuje sin mostrar medidas en la hoja del cliente. | P0 |
| HU-04 | Como administrador quiero guardar el presupuesto como borrador y que el sistema le asigne el correlativo `PRES-0001` y calcule totales para no numerar ni sumar a mano. | P0 |
| HU-05 | Como administrador quiero editar solo los borradores para que un presupuesto enviado o resuelto no cambie de importe. | P0 |
| HU-06 | Como administrador quiero enviar el presupuesto al cliente y que quede registrado el envío y su vencimiento a las 24 horas. | P0 |
| HU-07 | Como administrador quiero marcar el presupuesto como aprobado o rechazado para cerrar el ciclo comercial. | P0 |
| HU-08 | Como administrador quiero avanzar la etapa del servicio (visita técnica, presupuesto, instalación, entregado) para saber en qué va cada trabajo, sin que se imprima en la hoja. | P0 |
| HU-09 | Como administrador quiero generar el PDF del presupuesto y descargarlo desde Storage para enviárselo al cliente. | P0 |
| HU-10 | Como administrador quiero ver la hoja A4 del cliente y su anexo de croquis para revisar lo que recibirá, sin medidas de vanos. | P0 |
| HU-11 | Como administrador quiero copiar el texto de WhatsApp con el número, el total y la vigencia para enviarlo rápido por el celular. | P1 |
| HU-12 | Como cliente quiero recibir una hoja clara, con firma de la empresa, garantía de 3 meses y sin medidas para usarla como referencia. | P0 |
| HU-13 | Como administrador quiero ver cuánto se cotizó por mes y estado, llamándolo «cotizados» y nunca «ventas», para no confundirlo con ingresos cobrados. | P1 |
| HU-14 | Como administrador quiero que el sistema rechace presupuestos sin ítems, con más de 100 ítems o con total cero para no generar basura. | P0 |
| HU-15 | Como administrador quiero poder quitar o anular un presupuesto que ya no corresponde. | P1 **[PENDIENTE A3/D3]** |
| HU-16 | Como administrador quiero que el 5 % por pago con tarjeta se sume al total cuando aplique. | P1 **[PENDIENTE D2/A2]** |

## 5. Reglas de negocio (RN)

- **RN-01 · Dos presupuestos distintos.** El formal vive en `presupuestos/{PRES-0001}` (solo admin; escriben las functions) y la solicitud del cotizador en `presupuestos_solicitados/{GYA-AAAA-XXXX}`. No se mezclan.
- **RN-02 · Escritura solo por Cloud Functions.** `guardarPresupuesto`, `cambiarEstadoPresupuesto`, `cambiarEtapaPresupuesto` y `generarPresupuestoPdf` son `onCall` y todas empiezan con `requireAdmin` (sesión + claim `role == 'admin'`). La web solo lee; en `firestore.rules`, `presupuestos` tiene lectura admin y escritura desde cliente denegada.
- **RN-03 · Totales y correlativo en servidor.** Los importes, subtotal, IGV y total, y el correlativo `PRES-0001` se calculan en la function dentro de una transacción. El cliente nunca envía `importe`, `subtotal`, `igv` ni `total`; si los manda, no se usan.
- **RN-04 · Correlativo corrido.** `PRES-0001` es continuo, sin reinicio anual, en `contadores/presupuestos-formales`; si el número ya existe la function falla. No se borra un presupuesto para no dejar huecos (ver A3/D3).
- **RN-05 · Estados (hoy 4).** `borrador → enviado → aprobado | rechazado`; `aprobado` y `rechazado` son finales. Solo un `borrador` se puede editar. Los 17 estados de ADR 0007 dependen de contratos de Gemini ausentes **[PENDIENTE]**.
- **RN-06 · Vigencia de 24 horas.** `validezDias` por defecto es 1 (24 horas) y no se escribe en cada presupuesto; al pasar a `enviado` se fija `enviadoEl = ahora` y `venceEl = ahora + validezDias × 24 h`. Al resolverse (aprobado o rechazado) se fija `resueltoEl`. El editor ya no muestra campo de vigencia.
- **RN-07 · Etapa del servicio.** `visita_tecnica`, `presupuesto`, `instalacion`, `entregado`. Nace en `presupuesto`; instalación y entrega exigen estado `aprobado`; un rechazado no avanza; se guardan `etapa` y `etapaEl`. Es independiente del estado y **no se imprime en la hoja** (ADR 0010).
- **RN-08 · IGV incluido en el precio de línea.** `calcularTotales` toma `importe = cantidad × precioUnitario` como monto con IGV incluido, suma los importes para el total y desglosa `subtotal = total / 1,18` e `igv = total − subtotal`, en céntimos enteros. `moneda = "PEN"`, `igvRate = 0.18` se guardan con el documento. **[PENDIENTE A1/D1: confirmar si los precios de `productos` están sin IGV o con IGV; el plan original decía sin IGV y el código actual asume incluido.]**
- **RN-09 · Cliente.** Se puede elegir un cliente del directorio (`clienteId`) o escribir los datos en la hoja (4 campos opcionales: nombre o razón social, DNI o RUC, teléfono, dirección de obra). Los datos escritos que no estén vacíos pisan a los del directorio; el correo de relleno `cliente_NNN@gyacompany.com` se ignora. Un cliente desactivado no se puede cotizar.
- **RN-10 · Ítems.** De 1 a 100 líneas; cada línea tiene descripción (2–300 caracteres), unidad (`m2`, `ml`, `unidad`, `barra`, `plancha`, `kg`, `servicio`), cantidad > 0 y precio ≥ 0. Si la línea referencia un producto, este debe existir y estar activo; se copian su `sku` y su tipo (`producto` o `servicio`). El total debe ser mayor a 0.
- **RN-11 · Categorías y vanos.** 13 categorías oficiales + `otros`. Un vano opcional lleva ancho y alto > 0 y ≤ 20 m, apertura (8 tipos), sistema opcional (≤ 80 caracteres), color de perfil y de vidrio opcionales; solo afecta el dibujo, no el precio.
- **RN-12 · Hoja del cliente sin medidas.** La hoja 1 es texto de lo vendido; el anexo «Croquis por ambiente» va aparte, hasta 9 tarjetas por hoja en 3 columnas, sin cotas y con proporción nominal por apertura. Los dibujos no pierden vanos. **[PENDIENTE: numerar «Hoja N de M» cuando la hoja 1 crezca más de un A4 en la web.]**
- **RN-13 · Condiciones y firma.** La hoja lleva condiciones fijas (anticipo 50 % por defecto, finiquito, total, términos), el nombre de la **empresa** como firma (nunca el del dueño ni su cargo), garantía de **3 meses** y vigencia de **24 horas** impresa. Condiciones, comprobante (boleta o factura) y % de anticipo viajan dentro de `notas` porque el contrato de las functions no tiene campos propios.
- **RN-14 · PDF archivado.** `generarPresupuestoPdf` arma el PDF A4 con el mismo diseño, lo guarda en Storage en `presupuestos/{numero}/{numero}-v{n}.pdf` (la versión incrementa en cada generación) y actualiza `pdf.path`, `pdf.version` y fecha. Solo un admin lee el PDF; nadie escribe desde el cliente.
- **RN-15 · Cuentas y QR del PDF.** El PDF incluye QR y cuentas BBVA según el diseño de Figma **[PENDIENTE A4: el dueño debe confirmar cuentas, QR y dirección antes de darlo por cerrado]**.
- **RN-16 · «Cotizados», no «ventas».** Las cifras por mes y estado se llaman «cotizados»; un presupuesto aprobado no es una venta cobrada.
- **RN-17 · Sin datos privados.** Identidad y contacto solo de `companyData`; datos reales de clientes solo en Firestore, no en código, fixtures ni docs. Precios y plazos no confirmados no se inventan.
- **RN-18 · Costo de productos.** `costPrice` en `productos` es de lectura pública y debe moverse a una colección solo admin **[PENDIENTE A5, bloqueado]**.
- **RN-19 · Demo.** `NEXT_PUBLIC_DEMO=true` sirve para demo (no producción).
- **RN-20 · Despliegue.** Solo con autorización expresa, en este orden: functions → claims admin en producción → hosting → reglas de Firestore y Storage (P32 «no»; G1 sin respuesta).

## 6. Criterios de aceptación (AC)

- **AC-01 (HU-01, HU-04, RN-03, RN-04).** Dado un admin autenticado y un presupuesto válido sin `numero`, cuando guarda, entonces la function crea el siguiente `PRES-0001` en `borrador`, calcula importes, subtotal, IGV y total, y el presupuesto aparece en `/admin/presupuestos`. Aunque el cliente web envíe totales, se ignoran.
- **AC-02 (RN-02).** Dado un usuario sin sesión o sin claim admin, cuando llama a cualquiera de las cuatro callables, entonces recibe `unauthenticated` o `permission-denied` y no hay cambios.
- **AC-03 (HU-05, RN-05).** Dado un presupuesto en `borrador`, cuando el admin lo edita y guarda, entonces se actualizan los campos y los totales. Si está en `enviado`, `aprobado` o `rechazado`, la function lo rechaza con `failed-precondition`.
- **AC-04 (HU-14, RN-10).** Dado un presupuesto con 0 ítems, más de 100 ítems o total ≤ 0, cuando se intenta guardar, entonces se rechaza con error de validación y no se crea documento.
- **AC-05 (HU-06, RN-06).** Dado un borrador, cuando el admin lo envía, entonces `estado = enviado`, `enviadoEl = ahora` y `venceEl = ahora + 24 h` (con la validez por defecto de 1 día).
- **AC-06 (HU-07, RN-05).** Dado un presupuesto en `enviado`, cuando el admin aprueba o rechaza, entonces pasa a estado final y fija `resueltoEl`. Intentar cambiar desde `aprobado` o `rechazado` falla con `failed-precondition`.
- **AC-07 (HU-08, RN-07).** Dado un presupuesto en estado distinto de `aprobado`, cuando se intenta pasar la etapa a `instalacion` o `entregado`, entonces la function lo rechaza. En `aprobado` avanza y guarda `etapaEl`; en `rechazado` ninguna etapa avanza.
- **AC-08 (HU-09, RN-14).** Dado un presupuesto, cuando el admin genera el PDF, entonces se crea una nueva versión en Storage y el documento guarda `pdf.path`, `pdf.version` y fecha; el admin puede descargar el archivo.
- **AC-09 (HU-10, HU-12, RN-12, RN-13).** Dada la hoja web, el PDF o el texto de WhatsApp del cliente, cuando se revisan, entonces no muestran medidas de vanos ni cotas en los dibujos, imprimen vigencia de 24 horas, garantía de 3 meses y la firma es el nombre de la empresa.
- **AC-10 (RN-09).** Dado un cliente del directorio desactivado, cuando se intenta cotizar con él, entonces la function responde que el cliente está desactivado y no guarda.
- **AC-11 (RN-10).** Dado un ítem con producto desactivado o que ya no existe, cuando se guarda, entonces la function devuelve un error nombrando el ítem y no guarda.
- **AC-12 (RN-09).** Dados los datos del cliente escritos en la hoja vacíos o parciales, cuando se guarda, entonces los vacíos no pisan a los del directorio y el correo de relleno no se copia.
- **AC-13 (HU-13, RN-16).** Dada la lista o resumen de presupuestos, entonces las cifras dicen «cotizados» y se agrupan por mes y estado, nunca «ventas».
- **AC-14 (RN-02, RN-04).** Dado un cliente malicioso o una cuenta de cliente, cuando intenta borrar o escribir un presupuesto desde Firestore, entonces las reglas lo deniegan; los documentos solo los crea o modifica la function.
- **AC-15 (RN-02, RN-08).** Dada una línea de 2 unidades a S/ 100, cuando se calcula, entonces el importe es S/ 200,00, total S/ 200,00, subtotal S/ 169,49 e IGV S/ 30,51 (18 % incluido). *(Pendiente A1: confirmar si el precio de producto ya incluye IGV.)*

## 7. Requisitos por prioridad

| Prioridad | Requisito | AC |
| --- | --- | --- |
| P0 | Alta y edición de borradores con totales y correlativo en servidor | AC-01, AC-03, AC-04 |
| P0 | Solo callables admin y reglas de solo lectura para admin | AC-02, AC-14 |
| P0 | Flujo de estados y vigencia 24 h | AC-05, AC-06 |
| P0 | Etapas del servicio con requisito de aprobado | AC-07 |
| P0 | PDF archivado y descargable | AC-08 |
| P0 | Hoja del cliente sin medidas, garantía 3 meses, firma empresa | AC-09 |
| P0 | Validaciones de cliente e ítems contra Firestore | AC-10 a AC-12 |
| P1 | Texto de WhatsApp sin medidas | — |
| P1 | Cifras de cotizados | AC-13 |
| P1 | Nota interna separada de «Notas para el cliente» y formato de moneda único en el detalle (`UX-P06`) | — |
| P1 | Botón de anular/eliminar presupuesto | **[PENDIENTE A3/D3]** |
| P1 | Recargo 5 % por tarjeta | **[PENDIENTE D2/A2]** |
| P1 | Motivo en cada cambio de estado | **[PENDIENTE]** |
| P2 | 17 estados de ADR 0007 | **[PENDIENTE contratos Gemini]** |

## 8. Métricas de éxito

- 0 presupuestos con totales o correlativo calculados fuera de la function.
- 100 % de presupuestos con número único y sin huecos.
- PDF generado y descargado correctamente contra Storage real (pendiente de verificar).
- Tiempo de armado y guardado de un presupuesto en el editor (objetivo a fijar con datos reales).

## 9. Preguntas abiertas

- **A1/D1:** ¿los precios de `productos` están sin IGV o con IGV? Hoy el código de totales asume IGV incluido en el precio de línea; el plan original decía sin IGV. **[BLOQUEANTE]**
- **A2/D2:** ¿el 5 % por tarjeta se aplica sobre el total con IGV o sobre el subtotal? ¿Va en el presupuesto formal o solo en el cotizador? **[PENDIENTE]**
- **A3/D3:** ¿se puede anular o eliminar un presupuesto? ¿Vence solo a las 24 horas o queda abierto hasta que el admin lo cierre? **[PENDIENTE]**
- **A4:** confirmar cuentas BBVA, QR, dirección y plazo de entrega que se imprimen en el PDF. **[PENDIENTE]**
- **A5:** mover `costPrice` de `productos` a una colección solo admin. **[BLOQUEADO]**
- **A6:** probar el módulo en el emulador (falta Java en este equipo). **[PENDIENTE]**
- **Estados:** conseguir los contratos de Gemini para los 17 estados y sus transiciones (ADR 0007). **[PENDIENTE]**
- **Motivo de cambio de estado:** no implementado en `cambiarEstadoPresupuesto`. **[PENDIENTE]**
- **Textos fijos:** `docs/06-presupuestos/diseno-hoja-figma.md` pide confirmar dirección («Av. Los Fresnos 1250» o «Mz H Lt 16») y si se copian los hex exactos de Figma. **[PENDIENTE]**
- **Despliegue:** orden functions → claims en producción → hosting → reglas (G1 sin respuesta). **[PENDIENTE]**

## 10. Dependencias y estado actual

- **Código escrito (fases 0 a 7 del plan CRM):** schemas compartidos, callables, repositorios, editor A4, hoja, PDF y demo.
- **Verificado en web:** typecheck, lint, build y pruebas unitarias/de functions en la rama actual; **no** en emulador ni contra Storage real.
- **Herramientas:** `firebase` CLI instalado en este equipo; **Java no** (`C:\Program Files\Java` no existe), por lo que faltan emuladores y `tests/rules/firestore.rules.test.mjs`.
- **Riesgos:** desplegar reglas sin asignar claims deja sin acceso a los admin; el PDF sin verificar puede fallar en la descarga; los estados de 4 pueden cambiar a 17 y romper transiciones si se implementan sin contrato.
