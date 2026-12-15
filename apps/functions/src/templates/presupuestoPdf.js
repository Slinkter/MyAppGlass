// Hoja A4 del presupuesto formal (diseño del 2026-12-15: membrete con logo, banda hielo en la tabla,
// total en caja hielo, condiciones y firmas). Datos de empresa desde `companyData`.
// Plazo, garantía y forma de pago NO se escriben: el dueño aún no los define; salen como líneas en
// blanco para completar a mano. Las cuentas bancarias tampoco se imprimen hasta confirmar cuáles.
const fs = require("node:fs");
const path = require("node:path");
const PDFDocument = require("pdfkit");
const { companyData } = require("../shared/company-data");
const { UNIDAD_LABELS } = require("../shared/presupuesto-schema");

const TINTA = "#111111";
const GRIS = "#555555";
const LINEA = "#D9D6D0";
const MARINO = "#0B1F4B";
const HIELO = "#DCEBF5";
const CORAL = "#FF5A5F"; // único acento; solo en texto grande (>= 14 pt en negrita)
const MARGEN = 40;
const LOGO = path.join(__dirname, "..", "assets", "logo.png");

const fmtSoles = new Intl.NumberFormat("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtCantidad = new Intl.NumberFormat("es-PE", { maximumFractionDigits: 3 });
const fmtFecha = new Intl.DateTimeFormat("es-PE", { timeZone: "America/Lima", day: "2-digit", month: "2-digit", year: "numeric" });

const soles = (n) => `S/ ${fmtSoles.format(Number(n) || 0)}`;

/** Acepta Date, Timestamp de Firestore o ISO; devuelve Date o null. */
function aFecha(valor) {
  if (!valor) return null;
  if (valor instanceof Date) return valor;
  if (typeof valor.toDate === "function") return valor.toDate();
  const d = new Date(valor);
  return Number.isNaN(d.getTime()) ? null : d;
}

const fecha = (valor) => {
  const d = aFecha(valor);
  return d ? fmtFecha.format(d) : "—";
};

// Columnas de la tabla: [título, ancho, alineación]. Suman 515 pt (ancho útil de A4 con margen 40).
const COLUMNAS = [
  ["N.º", 30, "left"],
  ["Producto y especificación", 269, "left"],
  ["Cant.", 56, "right"],
  ["P. unit.", 76, "right"],
  ["Importe", 84, "right"],
];

const PAD = 6;

/** Cantidad con su unidad: "12 und", "2,5 m²". */
const cantidadTexto = (item) => `${fmtCantidad.format(item.cantidad)} ${UNIDAD_LABELS[item.unidad] || item.unidad}`;

function encabezadoTabla(doc, y, ancho) {
  doc.rect(MARGEN, y, ancho, 20).fill(HIELO);
  let x = MARGEN;
  doc.font("Helvetica-Bold").fontSize(7.5).fillColor(MARINO);
  COLUMNAS.forEach(([titulo, w, alinea]) => {
    doc.text(titulo.toUpperCase(), x + PAD, y + 7, { width: w - PAD * 2, align: alinea, characterSpacing: 0.4, lineBreak: false });
    x += w;
  });
  return y + 28;
}

function filaItem(doc, y, item, i) {
  const wDesc = COLUMNAS[1][1] - PAD * 2;
  doc.font("Helvetica").fontSize(9);
  const alto = Math.max(22, doc.heightOfString(String(item.descripcion), { width: wDesc }));
  let x = MARGEN;
  const celda = (texto, col, opts = {}) => {
    const [, w, alinea] = COLUMNAS[col];
    doc.font(opts.negrita ? "Helvetica-Bold" : "Helvetica").fontSize(opts.size || 9).fillColor(opts.color || TINTA);
    doc.text(String(texto), x + PAD, y, { width: w - PAD * 2, align: alinea });
    x += w;
  };
  celda(String(i + 1).padStart(2, "0"), 0, { color: GRIS });
  celda(item.descripcion, 1);
  celda(cantidadTexto(item), 2);
  celda(fmtSoles.format(item.precioUnitario), 3, { color: GRIS });
  celda(fmtSoles.format(item.importe), 4, { negrita: true });
  return y + alto + 10;
}

/**
 * Genera el PDF del presupuesto.
 * @param {object} p documento `presupuestos/{numero}`
 * @return {Promise<Buffer>}
 */
function renderPresupuestoPdf(p) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({
      size: "A4",
      margins: { top: MARGEN, left: MARGEN, right: MARGEN, bottom: 0 },
      bufferPages: true,
      info: { Title: `Presupuesto ${p.numero}`, Author: companyData.razonSocial },
    });
    const partes = [];
    doc.on("data", (parte) => partes.push(parte));
    doc.on("end", () => resolve(Buffer.concat(partes)));
    doc.on("error", reject);

    const ancho = doc.page.width - MARGEN * 2;
    const derecha = doc.page.width - MARGEN;
    const limite = doc.page.height - MARGEN - 34; // deja sitio al pie de página

    // --- Membrete ---
    doc.font("Helvetica-Bold").fontSize(7.5).fillColor(GRIS).text("VIDRIERÍA & ALUMINIO", MARGEN, MARGEN, { characterSpacing: 1.2 });
    doc.font("Times-Bold").fontSize(20).fillColor(MARINO).text("Glass & Aluminum Company S.A.C.", MARGEN, MARGEN + 13, { lineBreak: false });
    doc.font("Times-Bold").fontSize(15).fillColor(CORAL).text("PRESUPUESTO", MARGEN, MARGEN + 40, { characterSpacing: 1.5, lineBreak: false });
    doc.font("Helvetica").fontSize(8).fillColor(GRIS);
    doc.text(
      `${companyData.direccion}  ·  WhatsApp ${companyData.whatsappDisplay}  ·  ${companyData.contactEmail}`,
      MARGEN,
      MARGEN + 64,
      { width: ancho - 80, lineBreak: false },
    );
    if (fs.existsSync(LOGO)) doc.image(LOGO, derecha - 52, MARGEN - 4, { fit: [52, 52], align: "center" });
    doc.font("Helvetica-Bold").fontSize(7).fillColor(TINTA).text(`RUC ${companyData.ruc}`, derecha - 80, MARGEN + 52, { width: 80, align: "right", lineBreak: false });

    let y = MARGEN + 82;
    doc.moveTo(MARGEN, y).lineTo(derecha, y).lineWidth(1).strokeColor(TINTA).stroke();
    y += 12;

    // --- Cliente, obra, fecha y número ---
    const c = p.cliente || {};
    const yInfo = y;
    const etiqueta = (texto, x, yy, w, alinea) =>
      doc.font("Helvetica").fontSize(7.5).fillColor(GRIS).text(texto, x, yy, { width: w, align: alinea, lineBreak: false });

    etiqueta("Cliente", MARGEN, yInfo, 220);
    doc.font("Helvetica-Bold").fontSize(11).fillColor(TINTA).text(c.fullName || "—", MARGEN, yInfo + 11, { width: 220 });
    let yC = doc.y + 2;
    const documento = c.dniRuc ? `${String(c.dniRuc).length === 11 ? "RUC" : "DNI"} ${c.dniRuc}` : "";
    [documento, c.contactName ? `Contacto: ${c.contactName}` : "", [c.phone, c.email].filter(Boolean).join(" · ")]
      .filter(Boolean)
      .forEach((linea) => {
        doc.font("Helvetica").fontSize(8.5).fillColor(GRIS).text(linea, MARGEN, yC, { width: 220 });
        yC = doc.y + 1;
      });

    const xObra = MARGEN + 240;
    etiqueta("Dirección de obra", xObra, yInfo, 150);
    doc.font("Helvetica").fontSize(9).fillColor(TINTA).text([c.address, c.district].filter(Boolean).join(", ") || "—", xObra, yInfo + 11, { width: 150 });
    const yO = doc.y;

    etiqueta("Fecha  ·  N.º", derecha - 110, yInfo, 110, "right");
    doc.font("Helvetica-Bold").fontSize(9).fillColor(TINTA).text(`${fecha(p.enviadoEl || p.updatedAt || p.createdAt)}  ·  ${p.numero}`, derecha - 150, yInfo + 11, { width: 150, align: "right", lineBreak: false });
    const vence = p.venceEl ? ` (hasta el ${fecha(p.venceEl)})` : "";
    doc.font("Helvetica").fontSize(8.5).fillColor(GRIS).text(`Validez: ${p.validezDias} días${vence}`, derecha - 200, yInfo + 25, { width: 200, align: "right" });
    let yD = doc.y;
    if (p.estado === "borrador") {
      doc.font("Helvetica-Bold").fontSize(8.5).fillColor(GRIS).text("BORRADOR: no válido como presupuesto", derecha - 220, yD + 2, { width: 220, align: "right" });
      yD = doc.y;
    }
    y = Math.max(yC, yO, yD) + 16;

    // --- Tabla de ítems ---
    const pagina = () => {
      doc.addPage();
      doc.font("Times-Bold").fontSize(11).fillColor(MARINO).text("Glass & Aluminum Company S.A.C.", MARGEN, MARGEN, { lineBreak: false });
      doc.font("Helvetica-Bold").fontSize(8.5).fillColor(GRIS).text(`PRESUPUESTO ${p.numero}`, MARGEN, MARGEN + 2, { width: ancho, align: "right", lineBreak: false });
      doc.moveTo(MARGEN, MARGEN + 18).lineTo(derecha, MARGEN + 18).lineWidth(0.8).strokeColor(TINTA).stroke();
      return encabezadoTabla(doc, MARGEN + 28, ancho);
    };

    y = encabezadoTabla(doc, y, ancho);
    (p.items || []).forEach((item, i) => {
      doc.font("Helvetica").fontSize(9);
      const alto = Math.max(22, doc.heightOfString(String(item.descripcion), { width: COLUMNAS[1][1] - PAD * 2 })) + 10;
      if (y + alto > limite) y = pagina();
      y = filaItem(doc, y, item, i);
      doc.moveTo(MARGEN, y - 5).lineTo(derecha, y - 5).lineWidth(0.5).strokeColor(LINEA).stroke();
    });

    // --- Totales ---
    if (y + 110 > limite) y = pagina();
    y += 8;
    const xCaja = derecha - 230;
    const fila = (etiq, valor) => {
      doc.font("Helvetica").fontSize(9.5).fillColor(TINTA);
      doc.text(etiq, xCaja + 10, y, { width: 110, lineBreak: false });
      doc.text(valor, xCaja + 110, y, { width: 110, align: "right", lineBreak: false });
      y += 15;
    };
    fila("Subtotal", soles(p.subtotal));
    fila(`IGV (${Math.round((p.igvRate || 0) * 100)} %)`, soles(p.igv));
    doc.rect(xCaja, y, 230, 30).fill(HIELO);
    doc.font("Helvetica-Bold").fontSize(10).fillColor(MARINO).text("Total", xCaja + 10, y + 10, { width: 60, lineBreak: false });
    doc.font("Times-Bold").fontSize(16).fillColor(MARINO).text(soles(p.total), xCaja + 70, y + 7, { width: 150, align: "right", lineBreak: false });
    y += 36;
    doc.font("Helvetica").fontSize(7.5).fillColor(GRIS).text("Precios expresados en soles (S/), IGV incluido en el total.", xCaja, y, { width: 230, align: "right", lineBreak: false });
    y += 22;

    // --- Notas ---
    if (p.notas) {
      const alto = doc.heightOfString(p.notas, { width: ancho }) + 30;
      if (y + alto > limite) y = pagina();
      doc.font("Helvetica-Bold").fontSize(7.5).fillColor(MARINO).text("NOTAS", MARGEN, y, { characterSpacing: 1, lineBreak: false });
      doc.font("Helvetica").fontSize(9).fillColor(TINTA).text(p.notas, MARGEN, y + 12, { width: ancho });
      y = doc.y + 16;
    }

    // --- Condiciones: líneas en blanco hasta que el dueño las defina ---
    if (y + 150 > limite) y = pagina();
    doc.font("Helvetica-Bold").fontSize(7.5).fillColor(MARINO).text("CONDICIONES", MARGEN, y, { characterSpacing: 1, lineBreak: false });
    y += 14;
    [["Plazo de instalación"], ["Garantía"], ["Forma de pago"]].forEach(([etiq]) => {
      doc.font("Helvetica-Bold").fontSize(8.5).fillColor(TINTA).text(etiq, MARGEN, y, { width: 110, lineBreak: false });
      doc.moveTo(MARGEN + 115, y + 10).lineTo(derecha, y + 10).lineWidth(0.5).strokeColor(GRIS).stroke();
      y += 20;
    });
    doc.font("Helvetica-Bold").fontSize(8.5).fillColor(TINTA).text("Vigencia", MARGEN, y, { width: 110, lineBreak: false });
    doc.font("Helvetica").fontSize(8.5).fillColor(TINTA).text(`${p.validezDias} días desde el envío`, MARGEN + 115, y, { lineBreak: false });
    y += 36;

    // --- Firmas ---
    if (y + 50 > limite) y = pagina();
    y += 22;
    doc.moveTo(MARGEN, y).lineTo(MARGEN + 190, y).lineWidth(0.6).strokeColor(TINTA).stroke();
    doc.moveTo(derecha - 190, y).lineTo(derecha, y).stroke();
    doc.font("Helvetica").fontSize(8).fillColor(GRIS);
    doc.text("Cliente", MARGEN, y + 4, { width: 190, align: "center", lineBreak: false });
    doc.text(`${companyData.contactPerson} · ${companyData.contactTitle}`, derecha - 190, y + 4, { width: 190, align: "center", lineBreak: false });

    // --- Pie de cada página ---
    const { start, count } = doc.bufferedPageRange();
    for (let i = 0; i < count; i++) {
      doc.switchToPage(start + i);
      const yPie = doc.page.height - MARGEN - 12;
      doc.moveTo(MARGEN, yPie - 8).lineTo(derecha, yPie - 8).lineWidth(0.5).strokeColor(LINEA).stroke();
      doc.font("Helvetica").fontSize(7.5).fillColor(GRIS);
      doc.text(`${companyData.razonSocial} · ${companyData.horario}`, MARGEN, yPie, { width: ancho - 60, lineBreak: false });
      doc.text(`Pág. ${i + 1}/${count}`, derecha - 60, yPie, { width: 60, align: "right", lineBreak: false });
    }

    doc.end();
  });
}

module.exports = { renderPresupuestoPdf, aFecha };
