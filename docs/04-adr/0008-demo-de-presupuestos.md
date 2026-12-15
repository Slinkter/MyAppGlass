# ADR 0008: Demo de presupuestos sin Firebase

Estado: vigente · Fecha: 2026-12-15 · Fuentes: docs/06-presupuestos/demo.md

## Contexto

El flujo de presupuestos debe poder probarse sin emuladores (faltan Java y firebase-tools).

## Decisión

Con `NEXT_PUBLIC_DEMO=true` se usa un repositorio en memoria (con `localStorage`) detrás de la misma interfaz que usa Firestore, cargado con datos ficticios.

## Consecuencias

El modo demo nunca se activa en producción. Los fixtures no contienen nombres, teléfonos ni DNI reales.
