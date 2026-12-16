// Hojas A4 del presupuesto formal para el cliente (diseño de Figma, hojas 1 y 2): hoja 1 sin medidas ni
// precio unitario, con total, términos, pago por QR y transferencia; anexo de croquis
// de 9 tarjetas por hoja. Datos de empresa desde `companyData`; términos y cuentas desde
// `shared/hoja-presupuesto` (la misma fuente que la web). Yape, Plin y BBVA se escriben en texto porque
// pdfkit no pinta SVG. Medidas: el diseño está a 794 px de ancho; 1 px de diseño = 0,75 pt.
const fs = require("node:fs");
const path = require("node:path");
const PDFDocument = require("pdfkit");
const { companyData } = require("../shared/company-data");
const { dibujarCroquis, dibujarVano } = require("./vanoDibujo");
const { UNIDAD_LABELS } = require("../shared/presupuesto-schema");
const { sinDibujo, codigoVano, partirDescripcion, vanoEsquema } = require("../shared/vano-dibujo");
const {
  CROQUIS_POR_HOJA,
  TERMS_FIRST_COLUMN,
  HOJA_GIRO,
  HOJA_PAGO,
  buildSheetTerms,
  splitNotas,
  ETAPAS_SERVICIO,
  TITULO_ETAPAS,
} = require("../shared/hoja-presupuesto");

const INK = "#0B1F4B";
const SOFT = "#5B6573";
const LINE = "#D5E0EA";
const TINT = "#EDF4F9";
const NAVY = "#0B1F4B";
const RED = "#FF5A5F"; // coral: solo en el título grande
const PAPER = "#FFFFFF";
const PX = 0.75;
const MX = 44 * PX;
const MY = 40 * PX;
const LOGO = path.join(__dirname, "..", "assets", "logo.png");
const QR = path.join(__dirname, "..", "assets", "qr-bbva.png");
const WEB = "www.gyacompany.com";

const fmtSoles = new Intl.NumberFormat("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const fmtCantidad = new Intl.NumberFormat("es-PE", { maximumFractionDigits: 3 });
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "setiembre", "octubre", "noviembre", "diciembre"];

const soles = (n) => `S/ ${fmtSoles.format(Number(n) || 0)}`;

/** Acepta Date, Timestamp de Firestore o ISO; devuelve Date o null. */
function aFecha(valor) {
  if (!valor) return null;
  if (valor instanceof Date) return valor;
  if (typeof valor.toDate === "function") return valor.toDate();
  const d = new Date(valor);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** "4 de diciembre del 2026" en hora de Lima. */
const fecha = (valor) => {
  const d = aFecha(valor);
  if (!d) return "—";
  const lima = new Date(d.getTime() - 5 * 3600 * 1000);
  return `${lima.getUTCDate()} de ${MESES[lima.getUTCMonth()]} del ${lima.getUTCFullYear()}`;
};

const cantidadTexto = (item) => {
  const n = fmtCantidad.format(item.cantidad);
  return item.unidad === "unidad" || item.unidad === "servicio" ? n : `${n} ${UNIDAD_LABELS[item.unidad] || item.unidad}`;
};

const caja = (doc, x, y, w, h, fill, radio = 0, borde) => {
  if (radio) doc.roundedRect(x, y, w, h, radio);
  else doc.rect(x, y, w, h);
  if (fill && borde) doc.lineWidth(0.75).fillAndStroke(fill, borde);
  else if (fill) doc.fill(fill);
  else if (borde) doc.lineWidth(0.75).stroke(borde);
};

const texto = (doc, s, x, y, opts = {}) => {
  doc.font(opts.font || "Helvetica").fontSize(opts.size || 8).fillColor(opts.color || INK);
  doc.text(s, x, y, { lineBreak: false, ...opts.o });
};

/** Altura que ocupa un texto con ancho dado. */
const alto = (doc, s, w, font, size, lineGap = 0) => {
  doc.font(font).fontSize(size);
  return doc.heightOfString(s, { width: w, lineGap });
};

/** Encabezado y regla; devuelve la y siguiente. */
function encabezado(doc, p, ancho) {
  const derecha = MX + ancho;
  const logoSize = 54 * PX;
  if (fs.existsSync(LOGO)) doc.image(LOGO, MX, MY, { fit: [logoSize, logoSize] });
  const tx = MX + logoSize + 9;
  texto(doc, companyData.razonSocial, tx, MY + 2, { font: "Helvetica-Bold", size: 9.4 });
  texto(doc, `${HOJA_GIRO} · R.U.C. ${companyData.ruc}`, tx, MY + 15, { size: 7.5, color: SOFT });
  texto(doc, companyData.direccion, tx, MY + 25, { size: 7.5, color: SOFT });
  texto(doc, `${companyData.whatsappDisplay} · ${WEB}`, tx, MY + 35, { size: 7.5, color: SOFT });
  doc.font("Times-Bold").fontSize(21).fillColor(RED).text("PRESUPUESTO", derecha - 220, MY, { width: 220, align: "right", characterSpacing: 0.75, lineBreak: false });
  texto(doc, `N.º ${p.numero}`, derecha - 220, MY + 27, { font: "Helvetica-Bold", size: 8.25, o: { width: 220, align: "right" } });
  texto(doc, fecha(p.enviadoEl || p.updatedAt || p.createdAt), derecha - 220, MY + 39, { size: 8.25, color: SOFT, o: { width: 220, align: "right" } });
  const yRegla = MY + logoSize + 9;
  caja(doc, MX, yRegla, ancho, 1.5, NAVY);
  return yRegla + 9;
}

/** Cabecera corta de las hojas que continúan. */
function cabeceraCorta(doc, p, ancho) {
  texto(doc, companyData.razonSocial, MX, MY, { font: "Times-Bold", size: 10, color: NAVY });
  texto(doc, `PRESUPUESTO ${p.numero}`, MX, MY + 2, { font: "Helvetica-Bold", size: 8, color: SOFT, o: { width: ancho, align: "right" } });
  caja(doc, MX, MY + 16, ancho, 1, NAVY);
  return MY + 28;
}

const etiqueta = (doc, s, x, y) => texto(doc, s, x, y, { font: "Helvetica-Bold", size: 7.5, color: SOFT, o: { characterSpacing: 0.3 } });

function tarjetaCliente(doc, c, y, ancho) {
  const h = 60;
  const x = MX;
  const wDer = 118;
  const xDer = MX + ancho - wDer;
  const wIzq = xDer - 20 - x;
  etiqueta(doc, "CLIENTE", x, y + 2);
  doc.font("Times-Bold").fontSize(14.25).fillColor(NAVY).text(c.fullName || "—", x, y + 14, { width: wIzq, lineBreak: false, ellipsis: true });
  etiqueta(doc, "DNI / RUC", xDer, y + 2);
  texto(doc, c.dniRuc || "—", xDer, y + 17, { size: 8.25, o: { width: wDer, ellipsis: true } });
  etiqueta(doc, "DIRECCIÓN", x, y + 38);
  texto(doc, [c.address, c.district].filter(Boolean).join(", ") || "—", x, y + 49, { size: 8.25, o: { width: wIzq, ellipsis: true } });
  etiqueta(doc, "TELÉFONO", xDer, y + 38);
  texto(doc, c.phone || "—", xDer, y + 49, { size: 8.25, o: { width: wDer, ellipsis: true } });
  return y + h + 9;
}

/** Íconos de las etapas (trazos de Lucide, 24 × 24), uno por clave de `ETAPAS_SERVICIO`. */
const ICONOS_ETAPA = {
  visita: [
    "M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z",
    "m14.5 12.5 2-2", "m11.5 9.5 2-2", "m8.5 6.5 2-2", "m17.5 15.5 2-2",
  ],
  presupuesto: [
    "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
    "M14 2v5a1 1 0 0 0 1 1h5", "M10 9H8", "M16 13H8", "M16 17H8",
  ],
  instalacion: [
    "M8 2v3", "M16 2v3",
    "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z",
    "M3 9h18", "m9 15 2 2 4-4",
  ],
  completado: [
    "M12 22V12", "m16 17 2 2 4-4",
    "M21 11.127V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.729l7 4a2 2 0 0 0 2 .001l1.32-.753",
    "M3.29 7 12 12l8.71-5", "m7.5 4.27 8.997 5.148",
  ],
};

/** Dibuja un ícono de 24 × 24 con centro en (cx, cy) y lado `lado` pt. */
function icono(doc, trazos, cx, cy, lado, color) {
  const k = lado / 24;
  doc.save().translate(cx - lado / 2, cy - lado / 2).scale(k).lineWidth(2).lineCap("round").lineJoin("round").strokeColor(color);
  trazos.forEach((d) => doc.path(d).stroke());
  doc.restore();
}

function tarjetaEtapas(doc, y, ancho) {
  const h = 62;
  caja(doc, MX, y, ancho, h, PAPER, 6, LINE);
  doc.font("Times-Bold").fontSize(9.75).fillColor(NAVY).text(TITULO_ETAPAS, MX + 12, y + 8, { lineBreak: false });
  const n = ETAPAS_SERVICIO.length;
  const paso = (ancho - 24) / n;
  const r = 11;
  const cy = y + 34;
  ETAPAS_SERVICIO.forEach((e, i) => {
    const cx = MX + 12 + paso * i + paso / 2;
    const hecha = e.estado !== "pendiente";
    if (i < n - 1) {
      caja(doc, cx + r + 3, cy - 0.75, paso - 2 * r - 6, 1.5, e.estado === "hecha" ? NAVY : LINE);
    }
    doc.circle(cx, cy, r).lineWidth(0.75).fillAndStroke(hecha ? NAVY : TINT, hecha ? NAVY : LINE);
    icono(doc, ICONOS_ETAPA[e.clave], cx, cy, 11, hecha ? PAPER : NAVY);
    doc.circle(cx + r - 1, cy - r + 1, 4.6).lineWidth(0.75).fillAndStroke(PAPER, NAVY);
    texto(doc, String(i + 1), cx + r - 6.2, cy - r - 0.9, { font: "Helvetica-Bold", size: 6, color: NAVY, o: { width: 10, align: "center", lineBreak: false } });
    texto(doc, e.titulo, cx - paso / 2 + 4, cy + r + 4, { font: "Helvetica-Bold", size: 7.9, o: { width: paso - 8, align: "center" } });
  });
  return y + h + 9;
}

const COL = { ref: 78, cant: 36 * PX, importe: 84 * PX, gap: 10 * PX };
const CHIP_H = 14; // hueco de la etiqueta de medidas del editor: en el PDF del cliente queda vacío

function cabeceraTabla(doc, y, ancho) {
  const xImp = MX + ancho - 12 - COL.importe;
  const xCant = xImp - COL.gap - COL.cant;
  const o = { characterSpacing: 0.3 };
  caja(doc, MX, y, ancho, 19, TINT, 5);
  texto(doc, "REFERENCIA", MX + 12, y + 6, { font: "Helvetica-Bold", size: 7.5, color: SOFT, o });
  texto(doc, "DESCRIPCIÓN", MX + 12 + COL.ref + COL.gap, y + 6, { font: "Helvetica-Bold", size: 7.5, color: SOFT, o });
  texto(doc, "CANT.", xCant, y + 6, { font: "Helvetica-Bold", size: 7.5, color: SOFT, o: { ...o, width: COL.cant, align: "center" } });
  texto(doc, "IMPORTE", xImp, y + 6, { font: "Helvetica-Bold", size: 7.5, color: SOFT, o: { ...o, width: COL.importe, align: "right" } });
  return y + 23;
}

/** Dibuja una fila y devuelve la y siguiente (o solo su alto si `medir`). Plano sin cotas y con proporción nominal. */
function fila(doc, y, it, i, ancho, medir) {
  const { titulo, detalle } = partirDescripcion(it.descripcion);
  const conPlano = Boolean(it.vano) && !sinDibujo(it.descripcion);
  const xImp = MX + ancho - 12 - COL.importe;
  const xCant = xImp - COL.gap - COL.cant;
  const xDesc = MX + 12 + COL.ref + COL.gap;
  const wDesc = xCant - COL.gap - xDesc;
  const hT = alto(doc, titulo, wDesc, "Helvetica-Bold", 10);
  const hD = detalle ? alto(doc, detalle, wDesc, "Helvetica", 8.25, 2) + 3 : 0;
  const hTexto = 10 + hT + hD + (conPlano ? CHIP_H : 0);
  const h = Math.max(hTexto, conPlano ? 48 : 0, 14) + 16;
  if (medir) return h;
  if (conPlano) dibujarVano(doc, vanoEsquema(it.vano), MX + 12, y + 8, COL.ref, h - 16);
  texto(doc, String(i + 1).padStart(2, "0"), xDesc, y + 8, { size: 7.5, color: SOFT });
  doc.font("Helvetica-Bold").fontSize(10).fillColor(NAVY).text(titulo, xDesc, y + 18, { width: wDesc });
  if (detalle) doc.font("Helvetica").fontSize(8.25).fillColor(SOFT).text(detalle, xDesc, doc.y + 3, { width: wDesc, lineGap: 2 });
  const yc = y + h / 2 - 5;
  texto(doc, cantidadTexto(it), xCant, yc, { size: 8.25, o: { width: COL.cant, align: "center" } });
  texto(doc, soles(it.importe), xImp - 10, yc, { font: "Helvetica-Bold", size: 9, o: { width: COL.importe + 10, align: "right" } });
  caja(doc, MX, y + h - 0.5, ancho, 0.5, LINE);
  return y + h;
}

/** Total en una sola barra: la forma de pago va en los términos y en el bloque de pago. */
function barraTotal(doc, p, y, ancho) {
  const h = 34;
  caja(doc, MX, y, ancho, h, NAVY, 6);
  texto(doc, "TOTAL A PAGAR", MX + 12, y + 8, { font: "Helvetica-Bold", size: 8.25, color: PAPER, o: { characterSpacing: 0.3 } });
  texto(doc, "Incluye IGV", MX + 12, y + 19, { size: 7.9, color: PAPER });
  doc.font("Times-Bold").fontSize(19).fillColor(PAPER).text(soles(p.total), MX + ancho / 2, y + 8, { width: ancho / 2 - 12, align: "right", lineBreak: false });
  return y + h + 9;
}

function terminos(doc, terms, y, ancho) {
  const wCol = (ancho - 15) / 2;
  const medida = (lista) => lista.reduce((s, t) => s + alto(doc, t, wCol, "Helvetica", 7.5, 3) + 3, 0);
  const izq = terms.slice(0, TERMS_FIRST_COLUMN);
  const der = terms.slice(TERMS_FIRST_COLUMN);
  const h = 9 + 12 + Math.max(medida(izq), medida(der)) + 8;
  caja(doc, MX, y, ancho, 0.5, LINE);
  texto(doc, "TÉRMINOS Y CONDICIONES", MX, y + 9, { font: "Helvetica-Bold", size: 7.5, color: NAVY, o: { characterSpacing: 0.3 } });
  const col = (lista, x, desde) => {
    let yy = y + 22;
    lista.forEach((t, i) => {
      doc.font("Helvetica").fontSize(7.5).fillColor(INK).text(`${desde + i + 1}. ${t}`, x, yy, { width: wCol, lineGap: 3 });
      yy = doc.y + 3;
    });
  };
  col(izq, MX, 0);
  col(der, MX + wCol + 15, TERMS_FIRST_COLUMN);
  return { y: y + h + 9, h };
}

function pagoQr(doc, y, ancho) {
  const h = 78 + 18;
  caja(doc, MX, y, ancho, h, null, 6, LINE);
  const q = 78;
  caja(doc, MX + 12, y + 9, q, q, PAPER);
  if (fs.existsSync(QR)) doc.image(QR, MX + 12, y + 9, { fit: [q, q], align: "center", valign: "center" });
  else texto(doc, "QR pendiente", MX + 12, y + 9 + q / 2 - 4, { size: 8, color: SOFT, o: { width: q, align: "center" } });
  const x = MX + 12 + q + 12;
  texto(doc, "PAGA POR QR", x, y + 9, { font: "Helvetica-Bold", size: 7.5, color: NAVY, o: { characterSpacing: 0.3 } });
  texto(doc, "Escanee el QR con Yape, Plin o la app de su banco e ingrese el monto.", x, y + 21, { size: 7.9, o: { width: 190, lineBreak: true } });
  texto(doc, "Aceptamos Yape y Plin", x, y + 52, { font: "Helvetica-Bold", size: 7.9 });
  const xd = x + 205;
  caja(doc, xd, y + 9, 0.75, h - 18, LINE);
  texto(doc, "TRANSFERENCIA", xd + 12, y + 9, { font: "Helvetica-Bold", size: 7.5, color: NAVY, o: { characterSpacing: 0.3 } });
  texto(doc, HOJA_PAGO.banco, xd + 12, y + 24, { font: "Helvetica-Bold", size: 14, color: NAVY });
  texto(doc, `Cuenta corriente soles: ${HOJA_PAGO.cuentaCorrienteSoles}`, xd + 12, y + 46, { font: "Helvetica-Bold", size: 7.5 });
  texto(doc, `C.C.I.: ${HOJA_PAGO.cci}`, xd + 12, y + 57, { font: "Helvetica-Bold", size: 7.5 });
  return y + h + 9;
}

function firmas(doc, y, ancho) {
  const yy = y + 26;
  const w = (ancho - 42) / 2;
  caja(doc, MX, yy, w, 0.75, INK);
  caja(doc, MX + w + 42, yy, w, 0.75, INK);
  texto(doc, "Cliente", MX, yy + 4, { font: "Helvetica-Bold", size: 7.9, o: { width: w, align: "center" } });
  texto(doc, companyData.contactPerson, MX + w + 42, yy + 4, { font: "Helvetica-Bold", size: 7.9, o: { width: w, align: "center" } });
  texto(doc, companyData.contactTitle, MX + w + 42, yy + 15, { size: 7.5, color: SOFT, o: { width: w, align: "center" } });
  return yy + 30;
}

/** Tarjetas del anexo: una por línea con vano dibujable. */
function tarjetasCroquis(items) {
  return items.flatMap((it, i) =>
    it.vano && !sinDibujo(it.descripcion)
      ? [{
        codigo: codigoVano(it.descripcion, it.vano.apertura, i + 1),
        ...partirDescripcion(it.descripcion),
        importe: it.importe,
        vano: it.vano,
      }]
      : []
  );
}

function hojaAnexo(doc, p, ancho, tarjetas, todas, total) {
  doc.addPage();
  let y = encabezado(doc, p, ancho) + 3;
  doc.font("Times-Bold").fontSize(13.5).fillColor(NAVY).text("Anexo · Croquis por ambiente", MX, y, { lineBreak: false });
  const sub = `Presupuesto N.º ${p.numero} · Cliente: ${(p.cliente && p.cliente.fullName) || "—"} · Croquis referenciales · medidas finales se confirman en obra`;
  texto(doc, sub, MX, y + 19, { size: 8.25, color: SOFT, o: { width: ancho } });
  y += 40;
  const gap = 9;
  const cw = (ancho - gap * 2) / 3;
  const ch = 138;
  tarjetas.forEach((t, k) => {
    const x = MX + (k % 3) * (cw + gap);
    const yt = y + Math.floor(k / 3) * (ch + gap);
    caja(doc, x, yt, cw, ch, TINT, 6);
    doc.font("Times-Bold").fontSize(10).fillColor(NAVY).text(t.codigo, x + 9, yt + 9, { lineBreak: false });
    texto(doc, soles(t.importe), x + 9, yt + 10, { font: "Helvetica-Bold", size: 8.25, o: { width: cw - 18, align: "right" } });
    dibujarCroquis(doc, t.vano, x + 9, yt + 26, cw - 18, 60);
    doc.font("Helvetica-Bold").fontSize(8.25).fillColor(INK).text(t.titulo, x + 9, yt + 94, { width: cw - 18, height: 12, ellipsis: true });
    if (t.detalle) doc.font("Helvetica").fontSize(7.9).fillColor(SOFT).text(t.detalle, x + 9, yt + 107, { width: cw - 18, height: 22, ellipsis: true });
  });
  const yLey = y + 3 * (ch + gap) + 2;
  caja(doc, MX, yLey, ancho, 22, TINT, 4.5);
  texto(doc, "F = paño fijo", MX + 12, yLey + 7, { size: 7.9 });
  // Helvetica estándar no trae flechas: se dibujan con trazos.
  const flecha = (x, dir) => {
    doc.save().lineWidth(0.8).strokeColor(INK).lineCap("round");
    doc.moveTo(x, yLey + 11).lineTo(x + dir * 10, yLey + 11).stroke();
    doc.moveTo(x + dir * 10, yLey + 11).lineTo(x + dir * 7, yLey + 8.5).stroke();
    doc.moveTo(x + dir * 10, yLey + 11).lineTo(x + dir * 7, yLey + 13.5).stroke();
    doc.restore();
  };
  flecha(MX + 90, 1);
  flecha(MX + 116, -1);
  texto(doc, "= hoja corrediza", MX + 120, yLey + 7, { size: 7.9 });
  texto(doc, `Total ${todas.length} vanos: ${soles(total)}`, MX + 230, yLey + 7, { font: "Helvetica-Bold", size: 7.9, color: NAVY });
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
      margins: { top: MY, left: MX, right: MX, bottom: 0 },
      bufferPages: true,
      info: { Title: `Presupuesto ${p.numero}`, Author: companyData.razonSocial },
    });
    const partes = [];
    doc.on("data", (parte) => partes.push(parte));
    doc.on("end", () => resolve(Buffer.concat(partes)));
    doc.on("error", reject);

    const ancho = doc.page.width - MX * 2;
    const limite = doc.page.height - MY - 30; // sitio para el pie
    const { notas, condiciones } = splitNotas(p.notas);
    const items = p.items || [];
    const terms = buildSheetTerms(p.validezDias, condiciones);
    const croquis = tarjetasCroquis(items);

    // --- Hoja 1 ---
    let y = encabezado(doc, p, ancho);
    if (p.estado === "borrador") {
      texto(doc, "BORRADOR: no válido como presupuesto definitivo", MX, y - 2, { font: "Helvetica-Bold", size: 7.5, color: SOFT, o: { width: ancho, align: "right" } });
      y += 10;
    }
    y = tarjetaCliente(doc, p.cliente || {}, y, ancho);
    y = tarjetaEtapas(doc, y, ancho);
    doc.font("Times-Bold").fontSize(11.25).fillColor(NAVY).text("Detalle del presupuesto", MX, y, { lineBreak: false });
    texto(doc, "SUMINISTRO + INSTALACIÓN", MX, y + 3, { font: "Helvetica-Bold", size: 7.5, color: SOFT, o: { width: ancho, align: "right", characterSpacing: 0.6 } });
    y += 20;
    y = cabeceraTabla(doc, y, ancho);
    items.forEach((it, i) => {
      if (y + fila(doc, y, it, i, ancho, true) > limite) {
        doc.addPage();
        y = cabeceraTabla(doc, cabeceraCorta(doc, p, ancho), ancho);
      }
      y = fila(doc, y, it, i, ancho, false);
    });
    y += 9;

    const asegurar = (h) => {
      if (y + h > limite) {
        doc.addPage();
        y = cabeceraCorta(doc, p, ancho);
      }
    };
    if (notas) {
      const h = alto(doc, notas, ancho, "Helvetica", 7.5, 3) + 30;
      asegurar(h);
      caja(doc, MX, y, ancho, 0.5, LINE);
      texto(doc, "NOTAS", MX, y + 9, { font: "Helvetica-Bold", size: 7.5, color: NAVY, o: { characterSpacing: 0.3 } });
      doc.font("Helvetica").fontSize(7.5).fillColor(INK).text(notas, MX, y + 21, { width: ancho, lineGap: 3 });
      y += h + 9;
    }
    asegurar(34 + 9);
    y = barraTotal(doc, p, y, ancho);
    const hTerm = 9 + 12 + 90;
    asegurar(hTerm);
    y = terminos(doc, terms, y, ancho).y;
    asegurar(96 + 9);
    y = pagoQr(doc, y, ancho);
    asegurar(46);
    firmas(doc, y, ancho);

    // --- Hoja(s) de croquis: 9 tarjetas por hoja, sin perder ninguna ---
    const totalCroquis = croquis.reduce((s, t) => s + (Number(t.importe) || 0), 0);
    for (let k = 0; k < croquis.length; k += CROQUIS_POR_HOJA) {
      hojaAnexo(doc, p, ancho, croquis.slice(k, k + CROQUIS_POR_HOJA), croquis, totalCroquis);
    }

    // --- Pie de cada página ---
    const { start, count } = doc.bufferedPageRange();
    for (let i = 0; i < count; i++) {
      doc.switchToPage(start + i);
      const yPie = doc.page.height - MY - 8;
      caja(doc, MX, yPie - 9, ancho, 0.5, LINE);
      texto(doc, `${companyData.razonSocial} · R.U.C. ${companyData.ruc} · Hoja ${i + 1} de ${count}`, MX, yPie, { size: 7.5, color: SOFT, o: { width: ancho, align: "right" } });
    }

    doc.end();
  });
}

module.exports = { renderPresupuestoPdf, aFecha };
