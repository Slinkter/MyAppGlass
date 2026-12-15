/**
 * @file windowLine.ts
 * @description Convierte una ventana configurada del cotizador en el texto y el precio de una
 * línea de presupuesto. El precio sale del motor (`priceWindow`, sin IGV); los textos, de `quoteTexts`.
 */

import { computeSashes, formatMeasure, priceWindow, type WindowQuoteItem } from "@/entities/quote";
import type { Vano } from "@/entities/budget";
import { QUOTE_TEXTS } from "./quoteTexts";

/** Hojas de la ventana Nova → apertura del dibujo (1 hoja = paño fijo). */
const NOVA_APERTURA: Record<number, Vano["apertura"]> = { 1: "fija", 2: "corrediza2", 3: "corrediza3", 4: "corrediza4" };

const form = QUOTE_TEXTS.form;

export interface WindowLineData {
  descripcion: string;
  /** Precio unitario sin IGV. */
  precioUnitario: number;
  /** Medidas y hojas, para dibujar la ventana en la hoja A4. */
  vano: Vano;
}

export function windowLineData(item: Omit<WindowQuoteItem, "id">): WindowLineData {
  const parts = [
    `Ventana corrediza Nova ${formatMeasure(item.widthM)} × ${formatMeasure(item.heightM)} m`,
    `vidrio ${form.glassType.options[item.glass].label.toLowerCase()} ${form.glassColor.options[item.glassColor].toLowerCase()}`,
    `perfil ${form.profileColor.options[item.profileColor].toLowerCase()}`,
  ];
  if (item.finish !== "ninguno") parts.push(`acabado ${form.finish.options[item.finish].label.toLowerCase()}`);
  return {
    descripcion: parts.join(", "),
    precioUnitario: priceWindow(item).subtotal,
    vano: {
      anchoM: item.widthM,
      altoM: item.heightM,
      apertura: NOVA_APERTURA[computeSashes(item.widthM).count] ?? "fija",
      perfil: item.profileColor,
      vidrio: item.glassColor,
    },
  };
}
