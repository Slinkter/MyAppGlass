/**
 * @file condiciones.ts
 * @description Plazo, garantía, forma de pago, comprobante y % de anticipo se escriben a mano en la hoja y
 * viajan dentro de `notas` (el contrato de las functions no tiene campos propios). La lógica vive en
 * `@gya/shared` porque el PDF de las functions también la lee.
 * @module entities/budget/lib
 */
export { emptyCondiciones, joinNotas, splitNotas, type Condiciones } from "@gya/shared/lib/hoja-presupuesto";
