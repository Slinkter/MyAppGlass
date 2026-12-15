/**
 * @file sheetLayout.ts
 * @description Maqueta de la hoja A4 del presupuesto formal (diseño del 2026-12-15): membrete, cliente,
 * tabla con dibujo 2D por vano, totales, condiciones y firmas. Función pura: devuelve primitivas en mm
 * por página, que `ui/BudgetSheet.tsx` pinta en SVG para la vista previa y para imprimir (PDF).
 * Plazo, garantía y forma de pago salen como líneas en blanco: el dueño aún no las define.
 * @module entities/budget/lib
 */
import { sinMedidas, vanoEsquema, vanoPrimitivas } from "@gya/shared/lib/vano-dibujo";
import { companyData } from "@/shared/config/company-data";
import { APERTURA_LABELS, UNIDAD_LABELS } from "../model";
import type { Unidad, Vano } from "../model";
import { formatBudgetDate } from "./budgetDates";
import type { Condiciones } from "./condiciones";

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
  /** Plazo, garantía y forma de pago escritos en la hoja; vacíos se imprimen como línea en blanco. */
  condiciones?: Condiciones;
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
  { label: "Descripción", w: 126, align: "left" },
  { label: "Cant.", w: 18, align: "right" },
  { label: "Importe", w: 28, align: "right" },
];
const LIMITE = 276; // por debajo va el pie de página

const cantidadTexto = (it: BudgetSheetItem) => `${fmtCant.format(it.cantidad)} ${UNIDAD_LABELS[it.unidad] ?? it.unidad}`;

/**
 * Hoja(s) de dibujos: una tarjeta por vano, sin medidas ni cotas y con proporción nominal de la apertura,
 * para que ni los números ni la forma permitan cotizar en otra empresa. Solo si hay algún vano.
 */
function drawingsPages(data: BudgetSheetData, pages: SheetPrim[][], setCurrent: (pg: SheetPrim[]) => void): void {
  const conVano = data.items.map((it, i) => ({ it, n: i + 1 })).filter((x) => x.it.vano);
  if (conVano.length === 0) return;
  const COLS = 2;
  const CW = (W - 8) / COLS;
  const CH = 66;
  const POR_PAGINA = 8;
  for (let p = 0; p * POR_PAGINA < conVano.length; p++) {
    const pg: SheetPrim[] = [];
    pages.push(pg);
    setCurrent(pg);
    pg.push({ t: "text", x: M, y: 16, s: "Glass & Aluminum Company S.A.C.", size: 11, role: "navy", bold: true, serif: true });
    pg.push({ t: "text", x: 210 - M, y: 16, s: `ESQUEMAS ${data.numero ?? ""}`.trim(), size: 8, role: "muted", bold: true, align: "right" });
    pg.push({ t: "line", x1: M, y1: 19, x2: 210 - M, y2: 19, role: "navy", lw: 0.4 });
    pg.push({ t: "text", x: M, y: 27, s: "Esquemas referenciales de lo cotizado. Las medidas se confirman en obra.", size: 8, role: "muted" });
    conVano.slice(p * POR_PAGINA, (p + 1) * POR_PAGINA).forEach(({ it, n }, k) => {
      const x = M + (k % COLS) * (CW + 8);
      const y = 34 + Math.floor(k / COLS) * (CH + 4);
      pg.push({ t: "rect", x, y, w: CW, h: CH - 10, fill: "#F4F6F8", stroke: "line", lw: 0.25, rx: 2.5 });
      vanoPrimitivas(vanoEsquema(it.vano as Vano), x + 4, y + 4, CW - 8, CH - 18, PT).forEach((q) => {
        if (q.t === "rect") pg.push({ t: "rect", x: q.x, y: q.y, w: q.w, h: q.h, fill: q.fill, stroke: q.stroke, lw: q.lw, rx: q.rx });
        else if (q.t === "line") pg.push({ t: "line", x1: q.x1, y1: q.y1, x2: q.x2, y2: q.y2, role: q.stroke, lw: q.lw, dash: q.dash, round: q.round, opacity: q.opacity });
      });
      pg.push({ t: "text", x: x + CW / 2, y: y + CH - 5, s: `Ítem ${String(n).padStart(2, "0")} · ${APERTURA_LABELS[(it.vano as Vano).apertura] ?? ""}`, size: 8, role: "muted", align: "center" });
    });
  }
}

/** Devuelve las páginas de la hoja; cada una lista de primitivas en mm sobre un A4 de 210 × 297. */
export function layoutBudgetSheet(data: BudgetSheetData): SheetPrim[][] {
  const pages: SheetPrim[][] = [];
  let P: SheetPrim[] = [];
  let y = 0;

  const text = (x: number, yy: number, s: string, o: Partial<Extract<SheetPrim, { t: "text" }>> & { size?: number } = {}) =>
    P.push({ t: "text", x, y: yy, s, size: o.size ?? 9, role: o.role ?? "ink", bold: o.bold, serif: o.serif, align: o.align, cs: o.cs });
  const line = (x1: number, y1: number, x2: number, y2: number, role: string = "line", lw = 0.25) =>
    P.push({ t: "line", x1, y1, x2, y2, role, lw });

  const cols = colsBase();
  const iDesc = 1;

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
    // La hoja del cliente nunca lleva medidas: salen del texto aunque alguien las haya escrito.
    const texto = sinMedidas(it.descripcion);
    const i = texto.indexOf(", ");
    return i > 0 ? { title: texto.slice(0, i), spec: texto.slice(i + 2) } : { title: texto, spec: "" };
  };
  const descLines = (it: BudgetSheetItem) => {
    const { title, spec } = splitDesc(it);
    const w = cols[iDesc].w - 4;
    return { title: wrapText(title, 9, w), spec: spec ? wrapText(spec, 8, w) : [] };
  };
  const rowHeight = (it: BudgetSheetItem) => {
    const d = descLines(it);
    return Math.max(9, d.title.length * 3.9 + d.spec.length * 3.5 + 3);
  };

  data.items.forEach((it, i) => {
    const h = rowHeight(it);
    if (y + h > LIMITE) newPage(false);
    let x = M;
    text(x + 2, y + 4, String(i + 1).padStart(2, "0"), { size: 8.5, role: "muted" });
    x += cols[0].w;
    const d = descLines(it);
    d.title.forEach((l, k) => text(x + 2, y + 4 + k * 3.9, l, { size: 9, bold: true }));
    d.spec.forEach((l, k) => text(x + 2, y + 4 + d.title.length * 3.9 + 0.6 + k * 3.5, l, { size: 8, role: "muted" }));
    x += cols[iDesc].w;
    text(x + cols[iDesc + 1].w - 2, y + 4, cantidadTexto(it), { size: 9, align: "right" });
    x += cols[iDesc + 1].w;
    text(x + cols[iDesc + 2].w - 2, y + 4, fmt.format(it.importe), { size: 9, bold: true, align: "right" });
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

  // Condiciones: lo escrito en la hoja; si falta, línea en blanco
  need(48);
  text(M, y, "CONDICIONES", { size: 7, bold: true, role: "navy", cs: 0.4 });
  y += 6;
  const cond = data.condiciones;
  ([["Plazo de instalación", cond?.plazo], ["Garantía", cond?.garantia], ["Forma de pago", cond?.pago]] as const).forEach(([label, valor]) => {
    text(M, y, label, { size: 8.5, bold: true });
    if (valor?.trim()) text(M + 40, y, wrapText(valor, 8.5, W - 40)[0] ?? "", { size: 8.5 });
    else line(M + 40, y + 0.8, 210 - M, y + 0.8, "muted", 0.2);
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

  drawingsPages(data, pages, (pg) => {
    P = pg;
  });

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
    ...data.items.map((it, i) => `• ${String(i + 1).padStart(2, "0")} ${sinMedidas(it.descripcion)} (${cantidadTexto(it)}) — ${sheetSoles(it.importe)}`),
    "",
    `*Total: ${sheetSoles(data.total)}* (IGV incluido)`,
    `Validez: ${data.validezDias} días`,
    "Para confirmar, responda este mensaje.",
  ];
  return lines.filter((l, i) => l !== "" || lines[i - 1] !== "").join("\n").replace(/\n{3,}/g, "\n\n");
}
