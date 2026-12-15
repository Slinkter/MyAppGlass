/**
 * @file sheetLayout.ts
 * @description Maqueta de la hoja A4 del presupuesto formal (diseño del 2026-12-15): membrete, cliente,
 * tabla con dibujo 2D por vano, totales, condiciones y firmas. Función pura: devuelve primitivas en mm
 * por página, que `ui/BudgetSheet.tsx` pinta en SVG para la vista previa y para imprimir (PDF).
 * Plazo, garantía y forma de pago salen como líneas en blanco: el dueño aún no las define.
 * @module entities/budget/lib
 */
import { vanoPrimitivas } from "@gya/shared/lib/vano-dibujo";
import { companyData } from "@/shared/config/company-data";
import { APERTURA_LABELS, UNIDAD_LABELS } from "../model";
import type { Unidad, Vano } from "../model";
import { formatBudgetDate } from "./budgetDates";

export type SheetRole = "ink" | "muted" | "navy" | "coral" | "line" | "hielo" | "white";

export type SheetPrim =
  /** `fill` y `stroke` aceptan un rol de color de la hoja o un color propio (#rrggbb, del dibujo del vano). */
  | { t: "rect"; x: number; y: number; w: number; h: number; fill?: string; stroke?: string; lw?: number; rx?: number }
  | { t: "line"; x1: number; y1: number; x2: number; y2: number; role: string; lw: number; dash?: boolean; round?: boolean; opacity?: number }
  | {
      t: "text";
      x: number;
      y: number;
      s: string;
      size: number;
      role: SheetRole;
      bold?: boolean;
      serif?: boolean;
      align?: "left" | "center" | "right";
      cs?: number;
    }
  | { t: "img"; src: string; x: number; y: number; w: number; h: number };

export interface BudgetSheetItem {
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
    fullName: string;
    dniRuc: string;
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
}

const M = 14;
const W = 182;
const PT = 0.3528; // mm por punto tipográfico
const LOGO_SRC = "/logovcr.png";

const fmt = new Intl.NumberFormat("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtCant = new Intl.NumberFormat("es-PE", { maximumFractionDigits: 3 });
export const sheetSoles = (n: number): string => `S/ ${fmt.format(Number(n) || 0)}`;

/** Corte de líneas aproximado (Helvetica ≈ 0,52 em por carácter); evita medir texto en el navegador. */
export function wrapText(text: string, sizePt: number, widthMm: number): string[] {
  const perLine = Math.max(6, Math.floor(widthMm / (sizePt * PT * 0.52)));
  const out: string[] = [];
  String(text)
    .split("\n")
    .forEach((paragraph) => {
      let line = "";
      paragraph.split(/\s+/).forEach((word) => {
        const next = line ? `${line} ${word}` : word;
        if (next.length > perLine && line) {
          out.push(line);
          line = word;
        } else line = next;
      });
      out.push(line);
    });
  return out;
}

interface Col {
  label: string;
  w: number;
  align: "left" | "right";
}

const colsBase = (): Col[] => [
  { label: "N.º", w: 10, align: "left" },
  { label: "Producto y especificación", w: 102, align: "left" },
  { label: "Cant.", w: 18, align: "right" },
  { label: "P. unit.", w: 24, align: "right" },
  { label: "Importe", w: 28, align: "right" },
];
const colsDibujo = (): Col[] => [
  { label: "N.º", w: 9, align: "left" },
  { label: "Esquema 2D", w: 46, align: "left" },
  { label: "Descripción técnica", w: 57, align: "left" },
  { label: "Cant.", w: 17, align: "right" },
  { label: "P. unit.", w: 24, align: "right" },
  { label: "Importe", w: 28, align: "right" },
];

const DIBUJO_ALTO = 33; // tarjeta del dibujo (28) + nombre de la apertura (5)
const TARJETA_ALTO = 28;
const LIMITE = 276; // por debajo va el pie de página

const cantidadTexto = (it: BudgetSheetItem) => `${fmtCant.format(it.cantidad)} ${UNIDAD_LABELS[it.unidad] ?? it.unidad}`;

/** Devuelve las páginas de la hoja; cada una lista de primitivas en mm sobre un A4 de 210 × 297. */
export function layoutBudgetSheet(data: BudgetSheetData): SheetPrim[][] {
  const pages: SheetPrim[][] = [];
  let P: SheetPrim[] = [];
  let y = 0;

  const text = (x: number, yy: number, s: string, o: Partial<Extract<SheetPrim, { t: "text" }>> & { size?: number } = {}) =>
    P.push({ t: "text", x, y: yy, s, size: o.size ?? 9, role: o.role ?? "ink", bold: o.bold, serif: o.serif, align: o.align, cs: o.cs });
  const line = (x1: number, y1: number, x2: number, y2: number, role: string = "line", lw = 0.25) =>
    P.push({ t: "line", x1, y1, x2, y2, role, lw });

  const conDibujo = data.items.some((i) => i.vano);
  const cols = conDibujo ? colsDibujo() : colsBase();
  const iDesc = conDibujo ? 2 : 1;

  const tableHeader = () => {
    P.push({ t: "rect", x: M, y, w: W, h: 7, fill: "hielo" });
    let x = M;
    cols.forEach((c) => {
      const tx = c.align === "right" ? x + c.w - 2 : x + 2;
      text(tx, y + 4.8, c.label.toUpperCase(), { size: 6.8, bold: true, role: "navy", align: c.align, cs: 0.2 });
      x += c.w;
    });
    y += 10;
  };

  const newPage = (first: boolean) => {
    P = [];
    pages.push(P);
    if (first) {
      text(M, 16, "VIDRIERÍA & ALUMINIO", { size: 7.5, bold: true, role: "muted", cs: 0.5 });
      text(M, 24, "Glass & Aluminum Company S.A.C.", { size: 18, serif: true, bold: true, role: "navy" });
      text(M, 31.5, "PRESUPUESTO", { size: 14, serif: true, bold: true, role: "coral", cs: 1 });
      text(M, 37, `${companyData.direccion}  ·  WhatsApp ${companyData.whatsappDisplay}  ·  ${companyData.contactEmail}`, { size: 7.2, role: "muted" });
      P.push({ t: "img", src: LOGO_SRC, x: 210 - M - 18, y: 8, w: 18, h: 18 });
      text(210 - M, 31, `RUC ${companyData.ruc}`, { size: 7, bold: true, align: "right" });
      line(M, 41, 210 - M, 41, "navy", 0.5);
      y = 48;
      const c = data.cliente;
      text(M, y, "Cliente", { size: 7, role: "muted" });
      wrapText(c?.fullName || "— (elija un cliente)", 11, 80)
        .slice(0, 2)
        .forEach((l, i) => text(M, y + 5 + i * 4.8, l, { size: 11, bold: true }));
      let yc = y + 5 + 4.8 * Math.min(2, wrapText(c?.fullName || "— (elija un cliente)", 11, 80).length) + 0.5;
      const docLabel = c?.dniRuc ? `${c.dniRuc.length === 11 ? "RUC" : "DNI"} ${c.dniRuc}` : "";
      [docLabel, c?.contactName ? `Contacto: ${c.contactName}` : "", [c?.phone, c?.email].filter(Boolean).join(" · ")]
        .filter(Boolean)
        .forEach((l) => {
          text(M, yc, l, { size: 8, role: "muted" });
          yc += 3.7;
        });
      text(M + 88, y, "Dirección de obra", { size: 7, role: "muted" });
      const dir = [c?.address, c?.district].filter(Boolean).join(", ") || "—";
      wrapText(dir, 9, 50).slice(0, 3).forEach((l, i) => text(M + 88, y + 5 + i * 4.2, l, { size: 9 }));
      text(210 - M, y, "Fecha  ·  N.º", { size: 7, role: "muted", align: "right" });
      text(210 - M, y + 5, `${formatBudgetDate(data.fecha)}  ·  ${data.numero ?? "Borrador"}`, { size: 9, bold: true, align: "right" });
      const vence = data.venceEl ? ` (hasta el ${formatBudgetDate(data.venceEl)})` : "";
      text(210 - M, y + 9.5, `Validez: ${data.validezDias} días${vence}`, { size: 8, role: "muted", align: "right" });
      if (data.estado === "borrador") text(210 - M, y + 14, "BORRADOR: no válido como presupuesto", { size: 8, bold: true, role: "muted", align: "right" });
      y = Math.max(yc, y + 16) + 6;
    } else {
      text(M, 16, "Glass & Aluminum Company S.A.C.", { size: 11, serif: true, bold: true, role: "navy" });
      text(210 - M, 16, `PRESUPUESTO ${data.numero ?? ""}`.trim(), { size: 8, bold: true, role: "muted", align: "right" });
      line(M, 19, 210 - M, 19, "navy", 0.4);
      y = 26;
    }
    tableHeader();
  };

  newPage(true);

  /** Título (hasta la primera coma) y especificaciones, como en el esquema técnico anterior. */
  const splitDesc = (it: BudgetSheetItem) => {
    const i = it.descripcion.indexOf(", ");
    return i > 0 ? { title: it.descripcion.slice(0, i), spec: it.descripcion.slice(i + 2) } : { title: it.descripcion, spec: "" };
  };
  const descLines = (it: BudgetSheetItem) => {
    const { title, spec } = splitDesc(it);
    const w = cols[iDesc].w - 4;
    return { title: wrapText(title, 9, w), spec: spec ? wrapText(spec, 8, w) : [] };
  };
  const rowHeight = (it: BudgetSheetItem) => {
    const d = descLines(it);
    return Math.max(9, d.title.length * 3.9 + d.spec.length * 3.5 + 3, conDibujo && it.vano ? DIBUJO_ALTO + 2 : 0);
  };

  data.items.forEach((it, i) => {
    const h = rowHeight(it);
    if (y + h > LIMITE) newPage(false);
    let x = M;
    text(x + 2, y + 4, String(i + 1).padStart(2, "0"), { size: 8.5, role: "muted" });
    x += cols[0].w;
    if (conDibujo) {
      if (it.vano) {
        // Tarjeta redondeada de fondo suave, con el nombre de la apertura debajo
        P.push({ t: "rect", x: x + 1, y, w: cols[1].w - 4, h: TARJETA_ALTO, fill: "#F4F6F8", stroke: "line", lw: 0.25, rx: 2.5 });
        text(x + 1 + (cols[1].w - 4) / 2, y + TARJETA_ALTO + 3.6, APERTURA_LABELS[it.vano.apertura] ?? "", { size: 7, role: "muted", align: "center" });
        vanoPrimitivas(it.vano, x + 3, y + 1.5, cols[1].w - 8, TARJETA_ALTO - 3, PT).forEach((p) => {
          if (p.t === "rect") P.push({ t: "rect", x: p.x, y: p.y, w: p.w, h: p.h, fill: p.fill, stroke: p.stroke, lw: p.lw, rx: p.rx });
          else if (p.t === "line") P.push({ t: "line", x1: p.x1, y1: p.y1, x2: p.x2, y2: p.y2, role: p.stroke, lw: p.lw, dash: p.dash, round: p.round, opacity: p.opacity });
          else text(p.x, p.y, p.s, { size: p.size, bold: p.bold, role: p.muted ? "muted" : "navy", align: p.align });
        });
      }
      x += cols[1].w;
    }
    const d = descLines(it);
    d.title.forEach((l, k) => text(x + 2, y + 4 + k * 3.9, l, { size: 9, bold: true }));
    d.spec.forEach((l, k) => text(x + 2, y + 4 + d.title.length * 3.9 + 0.6 + k * 3.5, l, { size: 8, role: "muted" }));
    x += cols[iDesc].w;
    text(x + cols[iDesc + 1].w - 2, y + 4, cantidadTexto(it), { size: 9, align: "right" });
    x += cols[iDesc + 1].w;
    text(x + cols[iDesc + 2].w - 2, y + 4, fmt.format(it.precioUnitario), { size: 9, role: "muted", align: "right" });
    x += cols[iDesc + 2].w;
    text(x + cols[iDesc + 3].w - 2, y + 4, fmt.format(it.importe), { size: 9, bold: true, align: "right" });
    y += h;
    line(M, y, 210 - M, y);
    y += 2;
  });

  const need = (mm: number) => {
    if (y + mm > LIMITE) newPage(false);
  };

  // Totales
  need(34);
  y += 6;
  const bx = 210 - M - 76;
  text(bx + 3, y, "Subtotal", { size: 9 });
  text(210 - M - 3, y, sheetSoles(data.subtotal), { size: 9, align: "right" });
  y += 5;
  text(bx + 3, y, `IGV (${Math.round((data.igvRate || 0) * 100)} %)`, { size: 9 });
  text(210 - M - 3, y, sheetSoles(data.igv), { size: 9, align: "right" });
  y += 3.5;
  P.push({ t: "rect", x: bx, y, w: 76, h: 11, fill: "hielo" });
  text(bx + 3, y + 7.2, "Total", { size: 10, bold: true, role: "navy" });
  text(210 - M - 3, y + 7.6, sheetSoles(data.total), { size: 15, serif: true, bold: true, role: "navy", align: "right" });
  y += 15;
  text(210 - M, y, "Precios expresados en soles (S/), IGV incluido en el total.", { size: 7, role: "muted", align: "right" });
  y += 8;

  // Notas
  if (data.notas.trim()) {
    const lines = wrapText(data.notas, 9, W);
    need(8 + lines.length * 3.9);
    text(M, y, "NOTAS", { size: 7, bold: true, role: "navy", cs: 0.4 });
    lines.forEach((l, k) => text(M, y + 4.5 + k * 3.9, l, { size: 9 }));
    y += 8 + lines.length * 3.9;
  }

  // Condiciones: líneas en blanco hasta que el dueño las defina
  need(48);
  text(M, y, "CONDICIONES", { size: 7, bold: true, role: "navy", cs: 0.4 });
  y += 6;
  ["Plazo de instalación", "Garantía", "Forma de pago"].forEach((label) => {
    text(M, y, label, { size: 8.5, bold: true });
    line(M + 40, y + 0.8, 210 - M, y + 0.8, "muted", 0.2);
    y += 7;
  });
  text(M, y, "Vigencia", { size: 8.5, bold: true });
  text(M + 40, y, `${data.validezDias} días desde el envío`, { size: 8.5 });
  y += 14;

  // Firmas
  need(18);
  y += 6;
  line(M, y, M + 66, y, "ink", 0.3);
  line(210 - M - 66, y, 210 - M, y, "ink", 0.3);
  text(M + 33, y + 4, "Cliente", { size: 7.5, role: "muted", align: "center" });
  text(210 - M - 33, y + 4, `${companyData.contactPerson} · ${companyData.contactTitle}`, { size: 7.5, role: "muted", align: "center" });

  // Pie de cada página
  pages.forEach((pg, k) => {
    P = pg;
    line(M, 283, 210 - M, 283);
    text(M, 288, `${companyData.razonSocial} · ${companyData.horario}`, { size: 7, role: "muted" });
    text(210 - M, 288, `Pág. ${k + 1}/${pages.length}`, { size: 7, role: "muted", align: "right" });
  });

  return pages;
}

/** Resumen en texto para pegar en WhatsApp junto al PDF. */
export function budgetWhatsappText(data: BudgetSheetData): string {
  const lines = [
    `*${companyData.razonSocial}* · Presupuesto ${data.numero ?? "(borrador)"}`,
    `Cliente: ${data.cliente?.fullName ?? "—"}`,
    data.cliente?.address ? `Obra: ${[data.cliente.address, data.cliente.district].filter(Boolean).join(", ")}` : "",
    "",
    ...data.items.map((it, i) => `• ${String(i + 1).padStart(2, "0")} ${it.descripcion} (${cantidadTexto(it)}) — ${sheetSoles(it.importe)}`),
    "",
    `*Total: ${sheetSoles(data.total)}* (IGV incluido)`,
    `Validez: ${data.validezDias} días`,
    "Para confirmar, responda este mensaje.",
  ];
  return lines.filter((l, i) => l !== "" || lines[i - 1] !== "").join("\n").replace(/\n{3,}/g, "\n\n");
}
