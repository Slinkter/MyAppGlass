/**
 * @file demo.ts
 * @description Modo demo (ADR 0008): datos en memoria, sin Firebase. Se activa con `NEXT_PUBLIC_DEMO=true`
 * y solo en desarrollo: en un build de producción nunca se activa.
 */
export const IS_DEMO = process.env.NEXT_PUBLIC_DEMO === "true" && process.env.NODE_ENV !== "production";
