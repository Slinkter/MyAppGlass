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
- El PDF archivado no está disponible en demo; el cotizador público (`/presupuesto`) sigue imprimiendo su hoja con `window.print()`.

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

## Límites
- Hay 4 estados (borrador, enviado, aprobado, rechazado), los que hoy implementan las functions. Los 17 estados del ADR 0007 esperan los contratos de Gemini; no se inventaron.
- El motivo de cada cambio de estado no se guarda aún (el backend no lo registra): el historial se arma con las fechas existentes.
- Sin PII: nombres, DNI, RUC y teléfonos de los fixtures son inventados.
