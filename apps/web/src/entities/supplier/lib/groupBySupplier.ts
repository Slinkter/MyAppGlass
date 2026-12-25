/**
 * @file groupBySupplier.ts
 * @description Funciones puras para agrupar las líneas del pedido de compra por proveedor y calcular subtotales y total.
 * @module entities/supplier/lib
 */

import { round2 } from "@/entities/quote/lib/windowRules";
import type { SupplierId } from "../model";
import type { PurchaseGroup, PurchaseLine } from "../model/purchaseOrder";

/** Orden fijo en que aparecen los proveedores dentro del pedido. */
const SUPPLIER_ORDER: readonly SupplierId[] = ["corporacion_corrales", "eduhg", "hpd_glass", "favitem"];

/**
 * Agrupa las líneas por proveedor, en el orden fijo de `SUPPLIER_ORDER`.
 * Solo incluye los proveedores que tienen líneas. El subtotal es null si alguna línea no tiene precio.
 */
export function groupBySupplier(lineas: PurchaseLine[]): PurchaseGroup[] {
  const acc = new Map<
    SupplierId,
    { lineas: PurchaseLine[]; sinPrecio: boolean; sum: number }
  >();

  for (const linea of lineas) {
    let bucket = acc.get(linea.proveedor);
    if (!bucket) {
      bucket = { lineas: [], sinPrecio: false, sum: 0 };
      acc.set(linea.proveedor, bucket);
    }
    bucket.lineas.push(linea);
    if (linea.precio === null) {
      bucket.sinPrecio = true;
    } else {
      bucket.sum += linea.precio * linea.cantidad;
    }
  }

  const groups: PurchaseGroup[] = [];
  for (const proveedor of SUPPLIER_ORDER) {
    const bucket = acc.get(proveedor);
    if (!bucket) continue;
    groups.push({
      proveedor,
      lineas: bucket.lineas,
      subtotal: bucket.sinPrecio ? null : round2(bucket.sum),
    });
  }

  return groups;
}

/**
 * Total del pedido: suma de precio por cantidad de todas las líneas.
 * Devuelve null si alguna línea no tiene precio; lista vacía devuelve 0.
 */
export function purchaseTotal(lineas: PurchaseLine[]): number | null {
  if (lineas.some((linea) => linea.precio === null)) return null;
  return round2(lineas.reduce((acc, linea) => acc + (linea.precio ?? 0) * linea.cantidad, 0));
}
