/* eslint-disable */
// GENERADO desde packages/shared/src/lib/hoja-presupuesto.ts. No editar: correr `pnpm run shared:sync`.
"use strict";
/**
 * @file hoja-presupuesto.ts
 * @description Reglas de la hoja del presupuesto del cliente que comparten la web y el PDF de las
 * functions: condiciones escritas en la hoja (viajan dentro de `notas`), anticipo, términos y
 * condiciones, medios de pago y paginación del anexo de croquis.
 * No usa separadores numéricos ni imports relativos: se copia a functions con `pnpm run shared:sync`.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.HOJA_GIRO = exports.HOJA_PAGO = exports.TERM_GARANTIA = exports.TERM_VIGENCIA = exports.TERMS_FIRST_COLUMN = exports.GARANTIA_ALCANCE = exports.GARANTIA_FIJA = exports.VIGENCIA_DIAS_DEFECTO = exports.hojasDeCroquis = exports.CROQUIS_POR_HOJA = exports.ANTICIPO_PCT_DEFECTO = exports.emptyCondiciones = void 0;
exports.joinNotas = joinNotas;
exports.splitNotas = splitNotas;
exports.parseAnticipoPct = parseAnticipoPct;
exports.calcularAnticipo = calcularAnticipo;
exports.formatVigencia = formatVigencia;
exports.buildTerms = buildTerms;
exports.buildSheetTerms = buildSheetTerms;
const MARCA = "[CONDICIONES]";
const ETIQUETAS = [
    ["plazo", "Plazo de instalación"],
    ["garantia", "Garantía"],
    ["pago", "Forma de pago"],
    ["comprobante", "Comprobante"],
    ["anticipoPct", "Anticipo (%)"],
];
const emptyCondiciones = () => ({ plazo: "", garantia: "", pago: "", comprobante: "", anticipoPct: "" });
exports.emptyCondiciones = emptyCondiciones;
/** Une las notas con las condiciones; sin condiciones escritas devuelve solo las notas. */
function joinNotas(notas, cond) {
    const base = notas.trim();
    const lineas = ETIQUETAS.filter(([k]) => cond[k].trim() !== "").map(([k, etiqueta]) => etiqueta + ": " + cond[k].trim().replace(/\s*\n\s*/g, " "));
    if (lineas.length === 0)
        return base;
    return base + (base ? "\n\n" : "") + MARCA + "\n" + lineas.join("\n");
}
/** Separa lo guardado en `notas` en notas libres y condiciones. */
function splitNotas(raw) {
    const texto = raw ?? "";
    const i = texto.indexOf(MARCA);
    if (i < 0)
        return { notas: texto.trim(), condiciones: (0, exports.emptyCondiciones)() };
    const condiciones = (0, exports.emptyCondiciones)();
    texto
        .slice(i + MARCA.length)
        .split("\n")
        .forEach((linea) => {
        const par = ETIQUETAS.find(([, etiqueta]) => linea.startsWith(etiqueta + ":"));
        if (par)
            condiciones[par[0]] = linea.slice(par[1].length + 1).trim();
    });
    return { notas: texto.slice(0, i).trim(), condiciones };
}
exports.ANTICIPO_PCT_DEFECTO = 50;
/** Porcentaje de anticipo válido (1 a 100); cualquier otro valor usa el 50 % por defecto. */
function parseAnticipoPct(text) {
    const n = Number(String(text ?? "").replace(",", "."));
    return Number.isFinite(n) && n >= 1 && n <= 100 ? n : exports.ANTICIPO_PCT_DEFECTO;
}
/** Anticipo = total × %; finiquito = total − anticipo (en céntimos para no arrastrar error binario). */
function calcularAnticipo(total, pct) {
    const totalCent = Math.round(total * 100);
    const anticipoCent = Math.round((totalCent * pct) / 100);
    return { anticipo: anticipoCent / 100, finiquito: (totalCent - anticipoCent) / 100 };
}
/** Cuántas tarjetas de croquis caben en una hoja de anexo (3 columnas × 3 filas). */
exports.CROQUIS_POR_HOJA = 9;
/** Hojas de anexo con croquis: 9 tarjetas por hoja. */
const hojasDeCroquis = (conDibujo) => (conDibujo > 0 ? Math.ceil(conDibujo / exports.CROQUIS_POR_HOJA) : 0);
exports.hojasDeCroquis = hojasDeCroquis;
/** Regla de negocio (2026-12-16): el presupuesto vale 24 horas, es decir 1 día. */
exports.VIGENCIA_DIAS_DEFECTO = 1;
/** "24 horas" cuando la vigencia es de un día; "N días" para presupuestos antiguos con otra vigencia. */
function formatVigencia(dias) {
    return dias === 1 ? "24 horas" : dias + " días";
}
/** Regla de negocio: garantía unificada de 3 meses para todo trabajo instalado. */
exports.GARANTIA_FIJA = "3 meses";
exports.GARANTIA_ALCANCE = "Cubre defectos de fabricación, materiales e instalación realizada por nuestro personal; no cubre mal uso, golpes, accidentes, negligencia ni intervenciones de terceros.";
/** Cuántas cláusulas van en la primera columna del diseño. */
exports.TERMS_FIRST_COLUMN = 4;
/** Posición de la vigencia y de la garantía dentro de las cláusulas: el editor las escribe en su sitio. */
exports.TERM_VIGENCIA = 0;
exports.TERM_GARANTIA = 1;
/** Las ocho cláusulas fijas estandarizadas (vigencia 24 h y garantía fija de 3 meses). */
function buildTerms(input) {
    const g = input.garantia && input.garantia.trim() ? input.garantia.trim() : exports.GARANTIA_FIJA;
    return [
        "El presente presupuesto tiene una validez de " + formatVigencia(input.vigenciaDias) + " desde su fecha de emisión.",
        "Garantía fija de " + g + " en todo trabajo instalado. " + exports.GARANTIA_ALCANCE,
        "Todo reclamo o atención por garantía debe presentarse adjuntando copia de la boleta o factura emitida.",
        "Al momento de la entrega e instalación, el cliente verifica el acabado superficial del vidrio y aluminio; las observaciones estéticas por golpes o rayaduras deben reportarse en el acto.",
        "Los pagos con tarjeta de crédito o débito tienen un recargo adicional del 5 % sobre el total.",
        "Los pagos por transferencia bancaria, depósito, Yape o Plin (mediante el QR) no generan comisiones adicionales.",
        "Se consideran días hábiles de lunes a viernes, sin incluir sábados, domingos ni feriados.",
        "El plazo estimado de entrega e instalación puede ajustarse según la disponibilidad de materiales y condiciones externas de obra.",
    ];
}
/** Las cláusulas fijas más el plazo y la forma de pago, si se escribieron. */
function buildSheetTerms(validezDias, cond) {
    const terms = buildTerms({ vigenciaDias: validezDias, garantia: cond ? cond.garantia : "" });
    if (cond && cond.plazo.trim())
        terms.push("Plazo de instalación: " + cond.plazo.trim() + ".");
    if (cond && cond.pago.trim())
        terms.push("Forma de pago: " + cond.pago.trim() + ".");
    return terms;
}
/** Datos de transferencia: fuente única para la hoja web y el PDF. Confirmar con el dueño antes de imprimir. */
exports.HOJA_PAGO = {
    banco: "BBVA",
    cuentaCorrienteSoles: "0011-0106-0100041622",
    cci: "011-106-000100041622-20",
};
/** Giro que se imprime bajo el nombre de la empresa. */
exports.HOJA_GIRO = "Vidriería & Aluminio";
