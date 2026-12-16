/**
 * @file sheetLayout.ts
 * @description Tipos de los datos de la hoja del presupuesto (`BudgetSheetData`), formato de soles y el
 * texto de WhatsApp. La maqueta de las hojas vive en `ui/sheet/` y `lib/sheetModel.ts`.
 * @module entities/budget/lib
 */
import { sinMedidas } from "@gya/shared/lib/vano-dibujo";
import { companyData } from "@/shared/config/company-data";
import { GARANTIA_FIJA, formatVigencia } from "@gya/shared/lib/hoja-presupuesto";
import { UNIDAD_LABELS } from "../model";
import type { PresupuestoCategoria, Unidad, Vano } from "../model";
import type { Condiciones } from "./condiciones";

export interface BudgetSheetItem {
  categoria?: PresupuestoCategoria;
  descripcion: string;
  unidad: Unidad;
  cantidad: number;
  precioUnitario: number;
  importe: number;
  vano?: Vano;
}

export interface BudgetSheetData {
  /** null mientras es un borrador sin guardar. */
  numero: string | null;
  estado: "borrador" | "enviado" | "aprobado" | "rechazado";
  fecha: unknown;
  validezDias: number;
  venceEl?: unknown;
  cliente: {
    fullName?: string;
    dniRuc?: string;
    contactName?: string;
    phone?: string;
    email?: string;
    address?: string;
    district?: string;
  } | null;
  items: BudgetSheetItem[];
  subtotal: number;
  igv: number;
  igvRate: number;
  total: number;
  notas: string;
  /** Plazo, garantía y forma de pago escritos en la hoja; solo se imprimen los que tienen valor. */
  condiciones?: Condiciones;
}

const fmtCant = new Intl.NumberFormat("es-PE", { maximumFractionDigits: 3 });
const cantidadTexto = (it: BudgetSheetItem) => `${fmtCant.format(it.cantidad)} ${UNIDAD_LABELS[it.unidad] ?? it.unidad}`;

const fmt = new Intl.NumberFormat("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const sheetSoles = (n: number): string => `S/ ${fmt.format(Number(n) || 0)}`;

/** Resumen en texto para pegar en WhatsApp junto al PDF. */
export function budgetWhatsappText(data: BudgetSheetData): string {
  const obra = [data.cliente?.address?.trim(), data.cliente?.district?.trim()].filter(Boolean).join(", ");
  const lines = [
    `*${companyData.razonSocial}* · Presupuesto ${data.numero ?? "(borrador)"}`,
    `Cliente: ${data.cliente?.fullName?.trim() || "—"}`,
    obra ? `Obra: ${obra}` : "",
    "",
    ...data.items.map((it, i) => `• ${String(i + 1).padStart(2, "0")} ${sinMedidas(it.descripcion)} (${cantidadTexto(it)}) — ${sheetSoles(it.importe)}`),
    "",
    `*Total: ${sheetSoles(data.total)}* (IGV incluido)`,
    `Vigencia: ${formatVigencia(data.validezDias || 1)}`,
    `Garantía fija: ${data.condiciones?.garantia?.trim() || GARANTIA_FIJA}`,
    "Para confirmar, responda este mensaje.",
  ];
  return lines.filter((l, i) => l !== "" || lines[i - 1] !== "").join("\n").replace(/\n{3,}/g, "\n\n");
}
