// Dibujo esquemático (2D, en planta de frente) de una ventana para la hoja A4 del presupuesto.
// Hojas "fija" llevan una F; las "corrediza" una flecha hacia el centro del vano.
const MARINO = "#0B1F4B";
const GRIS = "#555555";
const VIDRIO = "#EAF3F9";

const fmtMedida = new Intl.NumberFormat("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/**
 * Dibuja el vano dentro de la caja (x, y, ancho, alto), con sus medidas.
 * @param {object} doc PDFDocument de pdfkit
 * @param {{anchoM:number, altoM:number, hojas:string[]}} vano
 * @param {number} x esquina superior izquierda de la caja
 * @param {number} y esquina superior izquierda de la caja
 * @param {number} w ancho de la caja en puntos
 * @param {number} h alto de la caja en puntos
 */
function dibujarVano(doc, vano, x, y, w, h) {
  const reservaAlto = 12; // medida del ancho debajo
  const reservaAncho = 16; // medida del alto a la derecha
  const escala = Math.min((w - reservaAncho) / vano.anchoM, (h - reservaAlto) / vano.altoM);
  const ancho = vano.anchoM * escala;
  const alto = vano.altoM * escala;
  const x0 = x + (w - reservaAncho - ancho) / 2;
  const y0 = y + (h - reservaAlto - alto) / 2;
  const n = vano.hojas.length;
  const hoja = ancho / n;

  doc.save();
  doc.rect(x0, y0, ancho, alto).fillAndStroke(VIDRIO, MARINO);
  doc.lineWidth(0.5).strokeColor(MARINO);
  for (let i = 1; i < n; i++) doc.moveTo(x0 + hoja * i, y0).lineTo(x0 + hoja * i, y0 + alto).stroke();

  vano.hojas.forEach((tipo, i) => {
    const cx = x0 + hoja * i + hoja / 2;
    const cy = y0 + alto / 2;
    if (tipo === "fija") {
      doc.font("Helvetica-Bold").fontSize(7).fillColor(MARINO).text("F", cx - 4, cy - 3.5, { width: 8, align: "center", lineBreak: false });
      return;
    }
    const dir = i < n / 2 ? 1 : -1; // hacia el centro del vano
    const medio = Math.min(hoja * 0.28, 7);
    const punta = cx + dir * medio;
    doc.lineWidth(0.6).strokeColor(MARINO);
    doc.moveTo(cx - dir * medio, cy).lineTo(punta, cy).stroke();
    doc.moveTo(punta, cy).lineTo(punta - dir * 2.4, cy - 1.8).stroke();
    doc.moveTo(punta, cy).lineTo(punta - dir * 2.4, cy + 1.8).stroke();
  });

  doc.font("Helvetica").fontSize(6.5).fillColor(GRIS);
  doc.text(`${fmtMedida.format(vano.anchoM)} m`, x0 - 10, y0 + alto + 3, { width: ancho + 20, align: "center", lineBreak: false });
  doc.text(fmtMedida.format(vano.altoM), x0 + ancho + 3, y0 + alto / 2 - 3, { width: reservaAncho - 3, lineBreak: false });
  doc.restore();
}

module.exports = { dibujarVano };
