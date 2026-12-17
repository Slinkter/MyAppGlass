# Spec: Cotizador del cliente (web y móvil)

> Estado: **borrador · bloqueado (no abierto al cliente)** · Fecha: 2026-12-17
> Fuentes: `AGENTS.md` §3–§4, `docs/10-planes/PENDIENTES.md` (P7, P9, P12, P19–P24, D1–D4), `docs/10-planes/PREGUNTAS-PENDIENTES.md` (A2, B6, D1–D2), `docs/06-presupuestos/cotizador-presupuesto/spec.md` (spec anterior del flujo público), `apps/web/src/app/presupuesto/page.tsx`, `apps/web/src/entities/quote/` (`windowRules.ts`, `quoteCalculator.ts`, `config/pricing.ts`), `apps/web/src/shared/schemas/presupuesto-schema.ts`, `firestore.rules`.
> Convención: **RN** = regla de negocio; **AC** = criterio de aceptación verificable. Lo que el dueño no definió queda **[PENDIENTE]** y no se inventa.

## 1. Problema

El cliente que quiere saber cuánto le cuesta una ventana u otro sistema no tiene hoy un camino público para obtener una cotización referencial desde el celular o la web. El cotizador existe como motor (`entities/quote`), pero su flujo público se cerró: `/presupuesto` redirige hoy al editor de presupuestos del admin. Además, el dueño indicó (P7) que el cliente «solo debe crear una cotización desde el celular o web» y no debe entrar al dashboard, en tanto que la regla vigente (2026-12-15) mantiene el cotizador como prototipo solo para vendedor/admin hasta que el dueño lo abra.

## 2. Objetivo y alcance

**Objetivo (cuando el dueño lo abra):** que un cliente, desde web o móvil y sin entrar al panel, obtenga una cotización referencial (`GYA-AAAA-XXXX`) de una o varias ventanas, la guarde o la comparta, y la empresa reciba la solicitud.

**Dentro:**

- Acceso del cliente a un flujo de cotización público (web y móvil) sin acceso al dashboard.
- Selección de sistema/categoría, medidas, vidrio, acabado y número de hojas (ventana Nova primero).
- Precio al instante con subtotal, flete (si aplica), IGV y total; recargo del 5 % por tarjeta.
- Carrito de varias ventanas que sobrevive a la recarga y al fallo de conexión.
- Número `GYA-AAAA-XXXX` reservado en transacción y guardado en `presupuestos_solicitados/{número}`.
- Hoja A4 / PDF y texto de WhatsApp sin medidas de vanos.
- Aviso interno de nueva solicitud **[PENDIENTE: si se mantiene el aviso]**.
- «Mis presupuestos» en `/mi-cuenta` solo si se aprueba B6.

**Fuera (no-objetivos):**

- Presupuestos formales `PRES-0001` con estados y PDF archivado: ver `presupuestos-formales.md`.
- Panel admin y acceso del cliente a `/admin/*`: prohibido por regla del dueño.
- Realidad aumentada: en pausa (D3/P25).
- Precios de sistemas sin confirmar: no se inventan (D1, P20, P21, P24).
- Rol `vendedor`: no existe hoy (solo `admin` y `cliente`); su creación no se hace sin orden.

## 3. Usuarios y permisos

| Persona | Puede | No puede |
| --- | --- | --- |
| **Cliente visitante** (sin cuenta) | Cotizar desde web/móvil cuando el dueño abra el flujo; guardar/imprimir su cotización | Entrar a `/admin`, ver presupuestos de otros |
| **Cliente con cuenta** | Lo anterior; ver solo sus cotizaciones en `/mi-cuenta` **solo si B6 se aprueba** | Entrar al dashboard |
| **Admin / vendedor** (hoy solo `admin`) | Usar el cotizador en prototipo y revisar las solicitudes `presupuestos_solicitados` | — |

## 4. Historias de usuario

| ID | Historia | Prioridad |
| --- | --- | --- |
| HU-01 | Como visitante desde mi celular o computadora quiero iniciar una cotización sin crear cuenta para conocer el precio referencial de mi ventana. | P0 (al abrir) |
| HU-02 | Como cliente quiero ingresar ancho y alto en metros y recibir un aviso claro si la medida está fuera de rango o requiere visita técnica. | P0 |
| HU-03 | Como cliente quiero saber cuántas hojas lleva mi ventana y cómo se reparten para entender qué recibiré. | P0 |
| HU-04 | Como cliente quiero elegir vidrio crudo o templado y, si quiero, arenado o laminado, para ajustar el precio a mi necesidad. | P0 |
| HU-05 | Como cliente quiero cotizar varias ventanas en un mismo presupuesto y que no se pierdan si recargo la página. | P0 |
| HU-06 | Como cliente quiero ver subtotal, flete (si estoy fuera de La Molina), IGV y total, y el recargo del 5 % si pago con tarjeta, para no llevarme sorpresas. | P0 |
| HU-07 | Como cliente quiero ver «Precio a definir» cuando un sistema aún no tiene precio, en lugar de un número inventado. | P0 |
| HU-08 | Como cliente quiero obtener mi cotización en una hoja A4/PDF o compartirla por WhatsApp para guardarla o llevarla a la tienda. | P0 |
| HU-09 | Como cliente quiero que si falla la conexión no se pierda lo que armé y poder reintentar. | P1 |
| HU-10 | Como personal de tienda quiero revisar las solicitudes con su número `GYA-AAAA-XXXX` para validar la cotización cuando el cliente venga. | P0 |
| HU-11 | Como cliente con cuenta quiero ver solo mis cotizaciones en `/mi-cuenta` para hacer seguimiento. | P1 (solo si B6) |
| HU-12 | Como usuario no admin quiero encontrarme con acceso restringido mientras el cotizador siga en prototipo, para que no se use como flujo público antes de tiempo. | P0 (hoy) |

## 5. Reglas de negocio (RN)

- **RN-01 · Estado prototipo (vigente).** Hasta que el dueño lo autorice, el cotizador es solo para admin/vendedor con sesión: `/presupuesto` redirige a `/admin/presupuestos/editor`; no se promociona en navegación, footer, CTA, sitemap ni SEO (AGENTS.md §3, decisión 2026-12-15). El rol `vendedor` no existe hoy; si se crear requiere tocar functions, `AuthContext` y reglas **[PENDIENTE: decisión del dueño]**.
- **RN-02 · Acceso del cliente al abrirse.** El cliente podrá crear su cotización desde web o móvil; nunca accederá a `/admin/*` ni al dashboard (P7).
- **RN-03 · Número de cotización.** Formato `GYA-AAAA-XXXX`; se reserva en `contadores/presupuesto-{año}` y se guarda en `presupuestos_solicitados/{número}` dentro de una transacción.
- **RN-04 · Catálogo.** `SystemType` tiene 9 valores: `ventana_nova`, `ventana_serie20`, `mampara_serie25`, `ventana_serie35`, `mampara_serie62`, `ducha_cristal`, `techo_policarbonato`, `ventana_acustica`, `ventana_pvc_abatible`. Los dos últimos llevan `pricePending: true` → la UI muestra «Precio a definir»; no se inventa su precio ni su % antirruido.
- **RN-05 · Precio de ventana Nova (por m², con todo incluido).** Vidrio crudo S/ 240/m² (sin IGV); templado +30 % sobre crudo; arenado o laminado S/ 80/m² (opcional, no ambos); área mínima cobrada 0,10 m². Incluye vidrio, perfiles, accesorios e instalación en La Molina (`WINDOW_PRICING`).
- **RN-06 · Límites de medida (ventana Nova).** Ancho 0,40–2,80 m y alto 0,40–2,40 m **[POR CONFIRMAR: el ancho mínimo 0,40 m está marcado como «por confirmar» en `pricing.ts`]**. Si se supera el máximo, se ofrece visita técnica. Sin dato válido, mensaje junto al campo.
- **RN-07 · Hojas.** El sistema elige de 2 a 4 hojas buscando que cada una mida entre 60 y 80 cm (margen ±5 cm): 2 = fija + corrediza; 3 = fija + corrediza + corrediza; 4 = fija + corrediza + corrediza + fija. Si el ancho es muy chico, recomienda ventana o vidrio fijo; si ninguna distribución cumple, indica que la medida la define el técnico.
- **RN-08 · Cuerpos por altura.** Si el alto supera 2,40 m, se divide en fijo superior, corredizo de 1,20 m y fijo inferior de 1,10 m. Con el tope actual de 2,40 m, la web no llega a dividir cuerpos; queda para presupuesto armado en tienda.
- **RN-09 · IGV y total.** Se muestra subtotal, IGV (18 %) y total (P9). El total con IGV es lo que paga en efectivo o por QR.
- **RN-10 · Recargo por tarjeta.** 5 % si se paga con tarjeta de crédito o débito (P9). El motor actual lo incluye en el precio de lista (`listPrice = total × 1,05`) y muestra el ahorro pagando en efectivo/QR. **[POR CONFIRMAR A2: si el 5 % se aplica sobre el total con IGV o sobre el subtotal.]**
- **RN-11 · Flete.** Fuera de La Molina se suma S/ 120 sin IGV (estándar para todo Lima); dentro de La Molina, S/ 0.
- **RN-12 · Medidas privadas.** Lo que ve el cliente (hoja web, PDF, texto de WhatsApp) no lleva medidas de los vanos; los dibujos van sin cotas y con proporción nominal. Las medidas solo se ven al crear o reabrir el borrador en `/admin/presupuestos/editor` (AGENTS.md §3, 2026-12-15).
- **RN-13 · Vigencia.** El presupuesto formal tiene vigencia fija de 24 horas (decisión 2026-12-16, ADR 0010). **[POR CONFIRMAR]** si la cotización del cliente muestra también 24 horas: el spec anterior hablaba de 15 días (P13).
- **RN-14 · Datos y tono.** Identidad y contacto solo de `companyData`; la empresa no fabrica (compra y ensambla/instala); el cliente no ve proveedores, sus fotos ni planos; zona de atención: La Molina, Surco, San Borja, San Isidro y Miraflores; garantía 3 meses; trato de usted; «antirruido» y «vidrio y aluminio».
- **RN-15 · Sistemas sin precio.** Si alguna línea usa un sistema sin precio definido (acústica, PVC), el total se marca como referencial y no se bloquea la cotización, pero no se muestra un monto inventado.
- **RN-16 · Precios pendientes del dueño.** Los precios y unidades por sistema y los cálculos (P19, P20, P21, P24; D1, D2 en `PREGUNTAS-PENDIENTES.md`) no se completan por inferencia.
- **RN-17 · Carrito persistente.** Varias ventanas en un mismo presupuesto; el carrito sobrevive a la recarga (almacenamiento local) y se puede limpiar con confirmación.
- **RN-18 · Tolerancia a fallos.** Si falla el guardado, el cliente conserva carrito y hoja y ve qué hacer para reintentar.
- **RN-19 · Aviso interno.** Al generarse una cotización se avisa a la empresa con número y contacto del cliente **[PENDIENTE: si se mantiene el aviso actual]**.
- **RN-20 · Mis presupuestos.** `/mi-cuenta` hoy solo muestra el login. Para que el cliente vea sus cotizaciones hay que guardar su `uid` en cada una y cambiar `firestore.rules` **[PENDIENTE: B6 sin responder]**.
- **RN-21 · Seguridad de las solicitudes.** Mientras siga en prototipo, `presupuestos_solicitados` y `contadores/presupuesto-{año}` solo los puede leer/crear/actualizar un admin; al abrirse al cliente habrá que endurecer las reglas y validar en servidor **[PENDIENTE: P7 en pausa]**.

## 6. Criterios de aceptación (AC)

- **AC-01 (HU-12, RN-01).** Dado un visitante sin sesión, cuando abre `/presupuesto`, entonces hoy no accede al cotizador: es redirigido a `/admin/presupuestos/editor` o al login/denegado por `AdminRouteGuard`. En la web pública no aparece enlace al cotizador (navegación, footer, CTA, sitemap).
- **AC-02 (HU-01, RN-02).** Cuando el dueño abra el flujo, un cliente desde el celular o la web puede iniciar y completar una cotización sin entrar a `/admin` ni al dashboard.
- **AC-03 (HU-10, RN-03).** Al generar una cotización se reserva el siguiente número `GYA-AAAA-XXXX` dentro de una transacción y el documento queda en `presupuestos_solicitados/{número}` con sus líneas, nombre y teléfono del cliente.
- **AC-04 (HU-07, RN-04, RN-15).** Dado que el cliente elige `ventana_acustica` o `ventana_pvc_abatible`, cuando se muestra el precio, entonces dice «Precio a definir», no muestra un monto inventado y el total se marca como referencial.
- **AC-05 (HU-02, RN-06).** Dado un ancho o alto no numérico o fuera de rango, cuando se valida, entonces aparece un mensaje junto al campo; si supera el máximo se ofrece visita técnica; si es válido se calcula el precio por m² con el área mínima.
- **AC-06 (HU-04, RN-05).** Dado una ventana de 1,20 × 1,00 m, vidrio crudo, sin acabado, en La Molina, cuando se cotiza, entonces el área cobrada es 1,20 m² y la base es S/ 288,00 sin IGV. Con templado se aplica +30 %; con arenado o laminado se suman S/ 80/m² (S/ 96,00 para 1,20 m²).
- **AC-07 (HU-03, RN-07).** Dados los anchos de ejemplo, cuando se calculan hojas, entonces 1,20 m → 2 hojas; 1,80 m → 3; 2,40 m → 3 de 80 cm; 2,60 m → 4. Un ancho muy chico recomienda fija y una medida sin distribución pide técnico.
- **AC-08 (HU-06, RN-09 a RN-11).** Dado que el cliente está fuera de La Molina, cuando se calculan los totales, entonces se suma flete S/ 120 sin IGV y se ven subtotal, IGV 18 % y total; el 5 % de tarjeta se muestra como precio de lista o línea aparte según la decisión A2.
- **AC-09 (RN-01).** Dada la web pública, cuando se revisan navegación, footer y `sitemap.xml`, entonces no hay enlaces al cotizador mientras siga en prototipo.
- **AC-10 (HU-08, RN-12).** Dada una hoja web, PDF o texto de WhatsApp para el cliente, cuando se revisa, entonces no muestra medidas de vanos ni cotas en los dibujos; muestra número, descripción de lo vendido, totales y vigencia.
- **AC-11 (HU-09, RN-18).** Dado que falla el guardado, cuando el cliente termina, entonces conserva carrito y hoja y ve una opción para reintentar.
- **AC-12 (HU-05, RN-17).** Dado un carrito con varias ventanas, cuando se recarga la página, entonces las líneas se conservan; al limpiar se pide confirmación.
- **AC-13 (HU-11, RN-20).** Dado B6 aprobado, cuando el cliente con sesión entra a `/mi-cuenta`, entonces ve solo sus cotizaciones; si B6 no se aprueba, la ruta sigue mostrando solo el login.

## 7. Requisitos por prioridad

| Prioridad | Requisito | AC |
| --- | --- | --- |
| P0 (hoy) | Bloqueo del acceso público y ausencia de enlaces al cotizador | AC-01, AC-09 |
| P0 (al abrir) | Cotización desde web/móvil sin panel para el cliente | AC-02 |
| P0 | Número `GYA-AAAA-XXXX` transaccional y guardado | AC-03 |
| P0 | Cálculo Nova validado (medidas, hojas, vidrio, acabado, área mínima) | AC-05 a AC-07 |
| P0 | Totales con IGV, flete y 5 % tarjeta | AC-08 |
| P0 | «Precio a definir» para sistemas sin precio | AC-04 |
| P0 | Hoja/PDF/WhatsApp sin medidas ni cotas | AC-10 |
| P1 | Carrito persistente y reintento ante fallo | AC-11, AC-12 |
| P1 | «Mis presupuestos» en `/mi-cuenta` (si B6) | AC-13 |
| P2 | Rol `vendedor` y aviso interno automático | [PENDIENTE] |

## 8. Métricas de éxito

- Tasa de cotizaciones completadas desde el inicio del flujo (cuando se abra).
- Tiempo medio para armar una cotización de 1 ventana: menos de 3 minutos.
- 0 cotizaciones con un total que no coincida con el motor de precios.
- 0 accesos de clientes al panel `/admin`.

## 9. Preguntas abiertas

- **Apertura y rol:** ¿cuándo se abre al cliente y con qué rol (solo admin hoy, crear `vendedor` o flujo público sin rol)? **[PENDIENTE]**
- **Flujo:** ¿el cliente usará un flujo público nuevo o se expondrá el editor actual a un rol vendedor? **`/presupuesto` hoy redirige al editor admin.** **[PENDIENTE]**
- **Precios:** D1 (precio, unidad e IGV de acústica y PVC), D2 (% antirruido), P19–P21 y P24 (cálculos y sistemas del catálogo). **[PENDIENTE]**
- **A2:** base del 5 % por tarjeta (total con IGV o subtotal). **[PENDIENTE]**
- **Vigencia:** ¿24 horas también para la cotización del cliente o solo para el presupuesto formal? **[PENDIENTE]**
- **B6:** «Mis presupuestos» en `/mi-cuenta`. **[PENDIENTE]**
- **Aviso interno:** ¿se mantiene el aviso a la empresa al generarse una cotización? **[PENDIENTE]**
- **Ancho mínimo** de 0,40 m marcado «por confirmar» en `pricing.ts`. **[POR CONFIRMAR]**

## 10. Dependencias y estado actual

- **Motor existente:** `entities/quote` (`windowRules.ts`, `quoteCalculator.ts`, `config/pricing.ts`). El flujo público anterior está descrito en `docs/06-presupuestos/cotizador-presupuesto/spec.md` (spec del 2026-11-11; varias respuestas del dueño siguen vigentes, pero el flujo ya no está expuesto).
- **Ruta actual:** `/presupuesto` → redirección a `/admin/presupuestos/editor`.
- **Bloqueos:** decisión de apertura; rol vendedor; reglas Firestore; precios pendientes; pruebas en emulador (falta Java en este equipo).
- **Riesgos:** reabrir el flujo sin endurecer reglas permitiría crear solicitudes sin control; mostrar medidas en salidas contradice la regla del dueño; precios no confirmados no deben mostrarse.
