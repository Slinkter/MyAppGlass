# Demo de presupuestos

Estado: vigente · Fecha: 2026-12-15 · Fuentes: ADR 0008, `apps/web/src/entities/budget/api/demoStore.ts`.

La demo abre el panel de presupuestos formales **sin Firebase ni emuladores** (no hacen falta Java ni `firebase-tools`). Los datos son ficticios y se guardan en memoria y en `localStorage` del navegador.

## Cómo arrancarla
PowerShell, desde la raíz del repo:
```powershell
$env:NEXT_PUBLIC_DEMO = "true"; pnpm run dev
```
Bash: `NEXT_PUBLIC_DEMO=true pnpm run dev`. Abra `http://localhost:3000/admin/presupuestos`.

- Solo funciona en desarrollo: en un build de producción `IS_DEMO` (`shared/config/demo.ts`) siempre es falso.
- Si ya tiene un `pnpm run dev` corriendo, deténgalo y arranque de nuevo con la variable (Next solo admite un servidor por proyecto).
- Para volver a los datos de ejemplo: borre la clave `gya-demo-presupuestos-v1` de `localStorage`.

## Qué hace en demo
- `AdminRouteGuard` deja pasar sin sesión.
- `subscribeToBudgets`, `subscribeToBudget`, `getBudget`, `saveBudget` y `changeBudgetStatus` usan `demoStore.ts` (misma interfaz que Firestore y las functions, mismas transiciones y mismo cálculo de totales con IGV).
- `subscribeToClients` entrega 4 clientes ficticios (`shared/demo/demoClients.ts`); los productos salen de `INITIAL_PRODUCTS`.
- El PDF archivado en el servidor no existe en demo. El PDF sale del navegador: en el detalle del presupuesto, «Imprimir o guardar PDF» (`window.print()`) imprime la hoja del cliente y la hoja de dibujos.
- Sin `NEXT_PUBLIC_DEMO=true`, «Guardar borrador» llama a la function `guardarPresupuesto`; si no está desplegada, responde 404. En demo no se llama a ninguna function.

## Recorrido de prueba (10 pasos)
1. Abra `/admin/presupuestos`: debe ver 6 presupuestos y las cifras (total cotizado, conteo por estado y cotizado por mes).
2. Filtre por «Enviado»: quedan 2.
3. Busque «Constructora»: queda el de la constructora de ejemplo.
4. Abra PRES-0004 (borrador): detalle con cliente, partidas, subtotal, IGV 18 % y total.
5. Pulse «Editar borrador», cambie una cantidad y guarde: los totales se recalculan.
6. Vuelva al detalle y envíe el presupuesto: pasa a «Enviado» y aparece la fecha de vencimiento.
7. Revise el «Historial»: «Borrador creado» y «Enviado al cliente» con sus fechas.
8. Apruebe el presupuesto: pasa a «Aprobado», es final y ya no ofrece más cambios.
9. Cree un presupuesto nuevo (`Nuevo presupuesto`): recibe el siguiente correlativo `PRES-0007`.
10. Recargue la página: los cambios se conservan; en `/design-system` > «Marca v2» compare la insignia y la línea de tiempo.

## Verificación
Probada en el navegador el 2026-12-15 (desarrollo, demo activa): lista, filtro, detalle, enviar, aprobar, historial, borrador nuevo (PRES-0007) y persistencia tras recargar; sin errores de consola.

## Editor en la hoja A4 (`/admin/presupuestos/editor`)
La hoja A4 es el único formulario: no hay ventanas, paneles ni selectores aparte. Solo son automáticos la fecha, el número (se asigna al guardar) y el subtotal, el IGV 18 % y el total. Todo lo demás se escribe a mano (ver ADR 0009).
- **Cliente:** solo 4 campos opcionales (Nombre o razón social, DNI o RUC, Teléfono y Dirección de obra); pueden quedar en blanco.
- **Líneas:** «+ Agregar línea» dentro de la hoja; cada una lleva descripción (auto-expandible), cantidad y precio. El importe se calcula solo.
- **Medidas y plano 2D:** fila plegable bajo cada línea con apertura, ancho y alto en metros; el editor muestra el plano arquitectónico 2D CAD con cotas (`F` en fijos, flechas en corredizas, líneas discontinuas en proyectante/batiente/ducha). Las medidas y el precio unitario son internos.
- **Hoja del cliente** (detalle, imprimir): hoja editorial alineada a `DESIGN.md` con descripción, cantidad e importe (sin medidas ni precio unitario). Los planos 2D van en lámina aparte (6 por página), sin cotas y con proporción nominal.
- **Condiciones** (plazo, garantía, forma de pago): se escriben en la hoja y se guardan dentro de `notas` bajo la marca `[CONDICIONES]` (`entities/budget/lib/condiciones.ts`); las que queden vacías no se imprimen.
- **Un solo botón:** «Guardar borrador» al pie de la hoja.
- Sin autocompletado de inventario, clientes ni historial, y sin precio calculado por el motor: quedan para una fase posterior.

## Límites
- Hay 4 estados (borrador, enviado, aprobado, rechazado), los que hoy implementan las functions. Los 17 estados del ADR 0007 esperan los contratos de Gemini; no se inventaron.
- El motivo de cada cambio de estado no se guarda aún (el backend no lo registra): el historial se arma con las fechas existentes.
- Sin PII: nombres, DNI, RUC y teléfonos de los fixtures son inventados.
