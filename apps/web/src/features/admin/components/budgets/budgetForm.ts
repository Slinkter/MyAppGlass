/**
 * @file budgetForm.ts
 * @description Estado del formulario del presupuesto formal. Cantidad y precio se guardan como
 * texto mientras se escribe (admite coma o punto decimal) y se convierten a número al enviar.
 */
import type { Product } from "@/entities/product";
import {
  calcularTotales,
  type GuardarPresupuestoInput,
  type Presupuesto,
  type PresupuestoItemInput,
  type TotalesPresupuesto,
  type Unidad,
  type Apertura,
  type Vano,
} from "@/entities/budget";
import type { PresupuestoCategoria } from "@/shared/schemas/presupuesto-schema";

export interface BudgetLineDraft {
  /** Clave estable para React; no se envía. */
  key: string;
  productoId?: string;
  categoria?: PresupuestoCategoria;
  tipo: "producto" | "servicio";
  descripcion: string;
  unidad: Unidad;
  cantidad: string;
  precioUnitario: string;
  /** Medidas (texto) y apertura del dibujo 2D de la hoja A4. */
  vano?: VanoDraft;
}

export interface VanoDraft {
  anchoM: string;
  altoM: string;
  apertura: Apertura;
  sistema?: string;
  perfil?: Vano["perfil"];
  vidrio?: Vano["vidrio"];
}

/** Vano numérico válido a partir del borrador de texto; undefined si falta o es inválido. */
export function vanoFromDraft(v: VanoDraft | undefined): Vano | undefined {
  if (!v) return undefined;
  const anchoM = parseDecimal(v.anchoM);
  const altoM = parseDecimal(v.altoM);
  if (!(anchoM > 0 && anchoM <= 20 && altoM > 0 && altoM <= 20)) return undefined;
  return {
    anchoM,
    altoM,
    apertura: v.apertura,
    ...(v.sistema?.trim() ? { sistema: v.sistema.trim() } : {}),
    ...(v.perfil ? { perfil: v.perfil } : {}),
    ...(v.vidrio ? { vidrio: v.vidrio } : {}),
  };
}

let lineCounter = 0;
const nextKey = (): string => `linea-${Date.now()}-${++lineCounter}`;

/** Convierte "12,5" o "12.5" en número; NaN si no es un número. */
export function parseDecimal(text: string): number {
  const clean = text.trim().replace(",", ".");
  return clean === "" ? Number.NaN : Number(clean);
}

export function newEmptyLine(tipo: BudgetLineDraft["tipo"] = "producto"): BudgetLineDraft {
  return {
    key: nextKey(),
    categoria: undefined,
    tipo,
    descripcion: "",
    unidad: tipo === "servicio" ? "servicio" : "unidad",
    cantidad: "1",
    precioUnitario: "",
  };
}

export function newLineFromProduct(product: Product): BudgetLineDraft {
  return {
    key: nextKey(),
    productoId: product.id,
    tipo: product.category === "servicio" ? "servicio" : "producto",
    descripcion: product.name,
    unidad: product.unit,
    cantidad: "1",
    precioUnitario: String(product.unitPrice),
  };
}

export function budgetToLines(budget: Presupuesto): BudgetLineDraft[] {
  return budget.items.map((item) => ({
    key: nextKey(),
    productoId: item.productoId,
    ...(item.categoria ? { categoria: item.categoria } : {}),
    tipo: item.tipo,
    descripcion: item.descripcion,
    unidad: item.unidad,
    cantidad: String(item.cantidad),
    precioUnitario: String(item.precioUnitario),
    ...(item.vano ? { vano: { anchoM: String(item.vano.anchoM), altoM: String(item.vano.altoM), apertura: item.vano.apertura, ...(item.vano.sistema ? { sistema: item.vano.sistema } : {}), perfil: item.vano.perfil, vidrio: item.vano.vidrio } } : {}),
  }));
}

/** Importe de una línea para la vista previa; 0 si aún no es un número válido. */
function safeNumber(text: string): number {
  const n = parseDecimal(text);
  return Number.isFinite(n) && n > 0 ? n : 0;
}

/** Totales de vista previa. El servidor recalcula los definitivos con la misma fórmula. */
export function previewTotals(lines: BudgetLineDraft[]): TotalesPresupuesto {
  return calcularTotales(
    lines.map((line) => ({ cantidad: safeNumber(line.cantidad), precioUnitario: safeNumber(line.precioUnitario) }))
  );
}

function lineToInput(line: BudgetLineDraft): PresupuestoItemInput {
  const item: PresupuestoItemInput = {
    descripcion: line.descripcion,
    unidad: line.unidad,
    cantidad: parseDecimal(line.cantidad),
    precioUnitario: parseDecimal(line.precioUnitario),
  };
  if (line.categoria) item.categoria = line.categoria;
  const vano = vanoFromDraft(line.vano);
  if (vano) item.vano = vano;
  if (line.productoId) item.productoId = line.productoId;
  else item.tipo = line.tipo;
  return item;
}

/** Datos del cliente escritos en la hoja; todos pueden quedar vacíos. */
export interface ClienteDraft {
  fullName: string;
  dniRuc: string;
  contactName: string;
  phone: string;
  email: string;
  address: string;
  district: string;
}

export const emptyCliente = (): ClienteDraft => ({ fullName: "", dniRuc: "", contactName: "", phone: "", email: "", address: "", district: "" });

export interface BudgetFormValues {
  numero?: string;
  /** Cliente del directorio, si se rellenó desde uno; opcional. */
  clienteId?: string;
  cliente: ClienteDraft;
  lines: BudgetLineDraft[];
  validezDias: string;
  notas: string;
}

/** Entrada para la function `guardarPresupuesto`. No incluye importes ni totales. */
export function toSaveInput(values: BudgetFormValues): GuardarPresupuestoInput {
  const input: GuardarPresupuestoInput = {
    ...(values.clienteId ? { clienteId: values.clienteId } : {}),
    cliente: values.cliente,
    items: values.lines.map(lineToInput),
    validezDias: Number(values.validezDias),
    notas: values.notas,
  };
  if (values.numero) input.numero = values.numero;
  return input;
}
