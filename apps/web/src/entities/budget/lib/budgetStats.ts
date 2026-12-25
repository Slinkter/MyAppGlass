/**
 * @file budgetStats.ts
 * @description Cifras de los presupuestos formales: cotizados por mes y por estado.
 * Es lo cotizado, no lo vendido: un presupuesto aprobado no es una venta cobrada.
 * @module entities/budget/lib
 */
import type { EstadoPresupuesto, Presupuesto } from "../model";
import { toDate } from "./budgetDates";

export interface StatusStat {
  estado: EstadoPresupuesto;
  cantidad: number;
  total: number;
}
export interface MonthStat {
  /** AAAA-MM */
  key: string;
  label: string;
  cantidad: number;
  total: number;
}

const ESTADOS: EstadoPresupuesto[] = ["borrador", "enviado", "aprobado", "rechazado"];
const monthFmt = new Intl.DateTimeFormat("es-PE", { month: "short", year: "numeric", timeZone: "America/Lima" });

export function statsByStatus(budgets: Presupuesto[]): StatusStat[] {
  const map = new Map<EstadoPresupuesto, StatusStat>(
    ESTADOS.map((estado) => [estado, { estado, cantidad: 0, total: 0 }]),
  );
  for (const b of budgets) {
    const stat = map.get(b.estado);
    if (!stat) continue;
    stat.cantidad += 1;
    stat.total += b.total;
  }
  return ESTADOS.map((estado) => map.get(estado)!);
}

/** Últimos `months` meses con datos, del más antiguo al más reciente. */
export function statsByMonth(budgets: Presupuesto[], months = 6): MonthStat[] {
  const map = new Map<string, MonthStat>();
  for (const b of budgets) {
    const d = toDate(b.createdAt);
    if (!d) continue;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const cur = map.get(key) ?? { key, label: monthFmt.format(d), cantidad: 0, total: 0 };
    cur.cantidad += 1;
    cur.total += b.total;
    map.set(key, cur);
  }
  return [...map.values()].sort((a, b) => a.key.localeCompare(b.key)).slice(-months);
}
