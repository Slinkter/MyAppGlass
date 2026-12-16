/**
 * @file sheetModel.ts
 * @description Modelo de la hoja 1 y del anexo de croquis del cliente (diseño de Figma): ítems en dos
 * niveles sin medidas ni precio unitario, anticipo y finiquito, términos, y las tarjetas de croquis
 * repartidas de 9 en 9. Función pura, sin React.
 * @module entities/budget/lib
 */
import { codigoVano, partirDescripcion, sinDibujo, vanoEsquema } from "@gya/shared/lib/vano-dibujo";
import {
  CROQUIS_POR_HOJA,
  buildSheetTerms,
  calcularAnticipo,
  hojasDeCroquis,
  parseAnticipoPct,
} from "@gya/shared/lib/hoja-presupuesto";
import { UNIDAD_LABELS } from "../model";
import type { Vano } from "../model";
import { toDate } from "./budgetDates";
import type { BudgetSheetData, BudgetSheetItem } from "./sheetLayout";

export { CROQUIS_POR_HOJA, buildSheetTerms, calcularAnticipo, hojasDeCroquis, parseAnticipoPct };
export { partirDescripcion as splitDescripcion };

const fmtCant = new Intl.NumberFormat("es-PE", { maximumFractionDigits: 3 });

const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "setiembre", "octubre", "noviembre", "diciembre"];

/** "4 de diciembre del 2026" (hora de Lima); raya si no hay fecha. */
export function formatSheetDate(value: unknown): string {
  const d = toDate(value);
  if (!d) return "—";
  const lima = new Date(d.getTime() - 5 * 3600 * 1000);
  return `${lima.getUTCDate()} de ${MESES[lima.getUTCMonth()]} del ${lima.getUTCFullYear()}`;
}

export interface SheetModelItem {
  n: string;
  titulo: string;
  detalle: string;
  cantidad: string;
  importe: number;
  /** Esquema del vano con proporción nominal: nunca lleva las medidas reales del cliente. */
  vano?: Vano;
}

/** Tarjeta del anexo: una por línea con vano dibujable. */
export interface CroquisCard {
  codigo: string;
  titulo: string;
  detalle: string;
  importe: number;
  vano: Vano;
}

export interface SheetModel {
  numero: string;
  fecha: string;
  clienteNombre: string;
  dniRuc: string;
  telefono: string;
  comprobante: string;
  direccion: string;
  items: SheetModelItem[];
  total: number;
  anticipoPct: number;
  anticipo: number;
  finiquito: number;
  notas: string;
  terms: string[];
  /** Tarjetas de croquis ya repartidas por hoja de anexo (9 por hoja). */
  croquis: CroquisCard[][];
  conDibujo: number;
  hojas: number;
}

const cantidadTexto = (it: BudgetSheetItem) => {
  const n = fmtCant.format(it.cantidad);
  return it.unidad === "unidad" || it.unidad === "servicio" ? n : `${n} ${UNIDAD_LABELS[it.unidad] ?? it.unidad}`;
};

/** Tarjetas de croquis de un presupuesto repartidas de 9 en 9; las líneas sin dibujo no generan tarjeta. */
export function buildCroquisPages(items: BudgetSheetItem[]): CroquisCard[][] {
  const cards: CroquisCard[] = items.flatMap((it, i) =>
    it.vano && !sinDibujo(it.descripcion)
      ? [{ codigo: codigoVano(it.descripcion, it.vano.apertura, i + 1), ...partirDescripcion(it.descripcion), importe: it.importe, vano: it.vano }]
      : []
  );
  const pages: CroquisCard[][] = [];
  for (let k = 0; k < cards.length; k += CROQUIS_POR_HOJA) pages.push(cards.slice(k, k + CROQUIS_POR_HOJA));
  return pages;
}

/** Convierte los datos del presupuesto en lo que imprimen la hoja 1 y el anexo del cliente. */
export function buildSheetModel(data: BudgetSheetData): SheetModel {
  const c = data.cliente;
  const cond = data.condiciones;
  const anticipoPct = parseAnticipoPct(cond?.anticipoPct);
  const { anticipo, finiquito } = calcularAnticipo(data.total, anticipoPct);
  const croquis = buildCroquisPages(data.items);
  const conDibujo = croquis.reduce((n, pg) => n + pg.length, 0);
  return {
    numero: data.numero ?? "BORRADOR",
    fecha: formatSheetDate(data.fecha),
    clienteNombre: c?.fullName?.trim() || "—",
    dniRuc: c?.dniRuc?.trim() || "—",
    telefono: c?.phone?.trim() || "—",
    comprobante: cond?.comprobante?.trim() || "Boleta",
    direccion: [c?.address, c?.district].filter(Boolean).join(", ").trim() || "—",
    items: data.items.map((it, i) => ({
      n: String(i + 1).padStart(2, "0"),
      ...partirDescripcion(it.descripcion),
      cantidad: cantidadTexto(it),
      importe: it.importe,
      ...(it.vano && !sinDibujo(it.descripcion) ? { vano: vanoEsquema(it.vano) } : {}),
    })),
    total: data.total,
    anticipoPct,
    anticipo,
    finiquito,
    notas: data.notas.trim(),
    terms: buildSheetTerms(data.validezDias, cond),
    croquis,
    conDibujo,
    hojas: 1 + croquis.length,
  };
}
