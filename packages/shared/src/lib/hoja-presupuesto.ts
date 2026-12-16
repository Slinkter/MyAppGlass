/**
 * @file hoja-presupuesto.ts
 * @description Reglas de la hoja del presupuesto del cliente que comparten la web y el PDF de las
 * functions: condiciones escritas en la hoja (viajan dentro de `notas`), anticipo, términos y
 * condiciones, medios de pago y paginación del anexo de croquis.
 * No usa separadores numéricos ni imports relativos: se copia a functions con `pnpm run shared:sync`.
 */

/** Plazo, garantía, forma de pago, comprobante y % de anticipo, escritos a mano en la hoja. */
export interface Condiciones {
  plazo: string;
  garantia: string;
  pago: string;
  /** "Boleta" o "Factura"; vacío se imprime como Boleta. */
  comprobante: string;
  /** Porcentaje de anticipo en texto; vacío usa el 50 % por defecto. */
  anticipoPct: string;
}

/** Estado de una etapa en la hoja: la visita ya ocurrió y el presupuesto es el documento que se está leyendo. */
export type EtapaEstado = "hecha" | "actual" | "pendiente";

export interface EtapaServicio {
  clave: "visita" | "presupuesto" | "instalacion" | "completado";
  titulo: string;
  estado: EtapaEstado;
}

export const TITULO_ETAPAS = "Etapas de su servicio";

/** Proceso del servicio, en orden. Para agregar una etapa basta sumarla aquí y darle ícono en la web y el PDF. */
export const ETAPAS_SERVICIO: EtapaServicio[] = [
  { clave: "visita", titulo: "Visita técnica", estado: "hecha" },
  { clave: "presupuesto", titulo: "Presupuesto", estado: "actual" },
  { clave: "instalacion", titulo: "Fecha de instalación", estado: "pendiente" },
  { clave: "completado", titulo: "Producto instalado", estado: "pendiente" },
];

const MARCA = "[CONDICIONES]";
const ETIQUETAS: Array<[keyof Condiciones, string]> = [
  ["plazo", "Plazo de instalación"],
  ["garantia", "Garantía"],
  ["pago", "Forma de pago"],
  ["comprobante", "Comprobante"],
  ["anticipoPct", "Anticipo (%)"],
];

export const emptyCondiciones = (): Condiciones => ({ plazo: "", garantia: "", pago: "", comprobante: "", anticipoPct: "" });

/** Une las notas con las condiciones; sin condiciones escritas devuelve solo las notas. */
export function joinNotas(notas: string, cond: Condiciones): string {
  const base = notas.trim();
  const lineas = ETIQUETAS.filter(([k]) => cond[k].trim() !== "").map(
    ([k, etiqueta]) => etiqueta + ": " + cond[k].trim().replace(/\s*\n\s*/g, " ")
  );
  if (lineas.length === 0) return base;
  return base + (base ? "\n\n" : "") + MARCA + "\n" + lineas.join("\n");
}

/** Separa lo guardado en `notas` en notas libres y condiciones. */
export function splitNotas(raw: string | undefined | null): { notas: string; condiciones: Condiciones } {
  const texto = raw ?? "";
  const i = texto.indexOf(MARCA);
  if (i < 0) return { notas: texto.trim(), condiciones: emptyCondiciones() };
  const condiciones = emptyCondiciones();
  texto
    .slice(i + MARCA.length)
    .split("\n")
    .forEach((linea) => {
      const par = ETIQUETAS.find(([, etiqueta]) => linea.startsWith(etiqueta + ":"));
      if (par) condiciones[par[0]] = linea.slice(par[1].length + 1).trim();
    });
  return { notas: texto.slice(0, i).trim(), condiciones };
}

export const ANTICIPO_PCT_DEFECTO = 50;

/** Porcentaje de anticipo válido (1 a 100); cualquier otro valor usa el 50 % por defecto. */
export function parseAnticipoPct(text: string | undefined): number {
  const n = Number(String(text ?? "").replace(",", "."));
  return Number.isFinite(n) && n >= 1 && n <= 100 ? n : ANTICIPO_PCT_DEFECTO;
}

/** Anticipo = total × %; finiquito = total − anticipo (en céntimos para no arrastrar error binario). */
export function calcularAnticipo(total: number, pct: number): { anticipo: number; finiquito: number } {
  const totalCent = Math.round(total * 100);
  const anticipoCent = Math.round((totalCent * pct) / 100);
  return { anticipo: anticipoCent / 100, finiquito: (totalCent - anticipoCent) / 100 };
}

/** Cuántas tarjetas de croquis caben en una hoja de anexo (3 columnas × 3 filas). */
export const CROQUIS_POR_HOJA = 9;

/** Hojas de anexo con croquis: 9 tarjetas por hoja. */
export const hojasDeCroquis = (conDibujo: number): number => (conDibujo > 0 ? Math.ceil(conDibujo / CROQUIS_POR_HOJA) : 0);

/** Vigencia por defecto (días) cuando el campo queda vacío. */
export const VIGENCIA_DIAS_DEFECTO = 15;

const GARANTIA_VACIA = "[por definir]";
export const GARANTIA_ALCANCE =
  "Cubre defectos de fabricación e instalación hecha por nuestro personal; no cubre mal uso, accidentes, negligencia ni instalaciones de terceros.";

/** Cuántas cláusulas van en la primera columna del diseño. */
export const TERMS_FIRST_COLUMN = 4;

/** Posición de la vigencia y de la garantía dentro de las cláusulas: el editor las escribe en su sitio. */
export const TERM_VIGENCIA = 0;
export const TERM_GARANTIA = 1;

/** Las ocho cláusulas fijas; solo cambian la vigencia y la garantía, que se escriben en cada presupuesto. */
export function buildTerms(input: { vigenciaDias: number; garantia: string }): string[] {
  const g = input.garantia.trim() || GARANTIA_VACIA;
  return [
    "La oferta tiene una validez de " + input.vigenciaDias + " días desde la fecha de emisión.",
    "Garantía: " + g + ". " + GARANTIA_ALCANCE,
    "Todo reclamo se presenta con copia de la boleta o factura emitida.",
    "No se aceptan reclamos después de 30 días calendario desde la entrega.",
    "Pagos con tarjeta de crédito o débito: recargo adicional del 5 % sobre el total.",
    "Depósitos o transferencias bancarias: sin comisiones adicionales.",
    "Días hábiles: de lunes a viernes, sin feriados ni festivos.",
    "El plazo de entrega e instalación es estimado y puede variar según disponibilidad de materiales y condiciones externas.",
  ];
}

/** Las cláusulas fijas más el plazo y la forma de pago, si se escribieron. */
export function buildSheetTerms(validezDias: number, cond?: Condiciones): string[] {
  const terms = buildTerms({ vigenciaDias: validezDias, garantia: cond ? cond.garantia : "" });
  if (cond && cond.plazo.trim()) terms.push("Plazo de instalación: " + cond.plazo.trim() + ".");
  if (cond && cond.pago.trim()) terms.push("Forma de pago: " + cond.pago.trim() + ".");
  return terms;
}

/** Datos de transferencia: fuente única para la hoja web y el PDF. Confirmar con el dueño antes de imprimir. */
export const HOJA_PAGO = {
  banco: "BBVA",
  cuentaCorrienteSoles: "0011-0106-0100041622",
  cci: "011-106-000100041622-20",
};

/** Giro que se imprime bajo el nombre de la empresa. */
export const HOJA_GIRO = "Vidriería & Aluminio";
