/**
 * @file budgetTimeline.ts
 * @description Historial de un presupuesto formal armado con las fechas que ya guarda el servidor
 * (creación, envío, resolución). El motivo de cada cambio todavía no se guarda en el backend.
 * @module entities/budget/lib
 */
import type { Presupuesto } from "../model";
import { formatBudgetDate, toDate } from "./budgetDates";

export type TimelineTone = "neutral" | "active" | "success" | "warning" | "danger";

export interface BudgetTimelineEvent {
  id: string;
  title: string;
  date: string;
  note?: string;
  tone: TimelineTone;
}

/** Eventos del más reciente al más antiguo. */
export function buildBudgetTimeline(b: Presupuesto): BudgetTimelineEvent[] {
  const events: BudgetTimelineEvent[] = [];
  if (b.resueltoEl && (b.estado === "aprobado" || b.estado === "rechazado")) {
    events.push({
      id: "resuelto",
      title: b.estado === "aprobado" ? "Aprobado" : "Rechazado",
      date: formatBudgetDate(b.resueltoEl),
      tone: b.estado === "aprobado" ? "success" : "danger",
    });
  }
  if (b.enviadoEl) {
    const vence = toDate(b.venceEl);
    events.push({
      id: "enviado",
      title: "Enviado al cliente",
      date: formatBudgetDate(b.enviadoEl),
      note: vence ? `Válido hasta el ${formatBudgetDate(vence)}.` : undefined,
      tone: "active",
    });
  }
  events.push({ id: "creado", title: "Borrador creado", date: formatBudgetDate(b.createdAt), tone: "neutral" });
  return events;
}
