# ADR 0010: Vigencia de 24 horas y hoja del cliente sin nombre del dueño

Estado: vigente · Fecha: 2026-12-16 · Fuentes: decisión del dueño, `docs/06-presupuestos/diseno-hoja-figma.md`

## Contexto

La hoja del presupuesto permitía escribir la vigencia en días (15 por defecto), mostraba "Etapas de su servicio" y firmaba con el nombre y el cargo del dueño.

## Decisión

1. **El presupuesto tiene 24 horas de vigencia.** Es una regla de negocio, no un campo que se escriba en cada presupuesto. Se guarda como `validezDias = 1` (`VALIDEZ_DIAS_DEFECTO` en `@gya/shared`) y se muestra como "24 horas" (`formatVigencia`). La cláusula 1 de los términos dice: "La oferta tiene una validez de 24 horas desde la fecha de emisión." Los presupuestos antiguos con otra cantidad de días se siguen mostrando en días.
2. **La hoja del cliente y el PDF llevan el nombre de la empresa, no el del dueño.** La firma de la empresa dice "GLASS & ALUMINUM COMPANY S.A.C." sin nombre de persona ni cargo (`SHEET_COMPANY.firmante`).
3. **La hoja ya no imprime "Etapas de su servicio"** (visita técnica, presupuesto, fecha de instalación, producto instalado). Ese avance se registra en la base de datos, en el registro del presupuesto, y no en el papel: campo `etapa` (`visita_tecnica` → `presupuesto` → `instalacion` → `entregado`) y `etapaEl`. Nace en `presupuesto`. Solo un admin la cambia, con la callable `cambiarEtapaPresupuesto`; la instalación y la entrega exigen el presupuesto aprobado y uno rechazado no avanza. Es independiente del `estado` (borrador, enviado, aprobado, rechazado). El detalle del presupuesto la muestra y la cambia.

## Consecuencias

- El editor ya no tiene el campo de vigencia; la validez corre desde que el presupuesto se marca como enviado (`venceEl = enviadoEl + validezDias`).
- Los presupuestos anteriores no tienen `etapa`; el detalle los muestra en "Presupuesto".
- Cambiar la vigencia exige tocar `VALIDEZ_DIAS_DEFECTO` y esta decisión.
- El nombre del dueño sigue existiendo en `companyData` para otros usos de la web, pero no se imprime en los presupuestos.
