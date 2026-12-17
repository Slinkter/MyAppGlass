// Dibuja en pdfkit las primitivas del dibujo 2D de un vano (definidas en `shared/vano-dibujo`,
// la misma fuente que usa la hoja de la web).
import { vanoPrimitivas, croquisPrimitivas } from "@gya/shared/lib/vano-dibujo";

const MARINO = "#0B1F4B";
const GRIS = "#555555";

/**
 * Dibuja el vano dentro de la caja (x, y, ancho, alto), con sus medidas.
 * @param {object} doc PDFDocument de pdfkit
 * @param {{anchoM:number, altoM:number, apertura:string, perfil?:string, vidrio?:string}} vano
 * @param {number} x esquina superior izquierda de la caja
 * @param {number} y esquina superior izquierda de la caja
 * @param {number} w ancho de la caja en puntos
 * @param {number} h alto de la caja en puntos
 */
function dibujarVano(doc, vano, x, y, w, h) {
  doc.save();
  vanoPrimitivas(vano, x, y, w, h, 1).forEach((p) => {
    if (p.t === "rect") {
      if (p.rx) doc.roundedRect(p.x, p.y, p.w, p.h, p.rx);
      else doc.rect(p.x, p.y, p.w, p.h);
      if (p.fill && p.stroke) doc.lineWidth(p.lw).fillAndStroke(p.fill, p.stroke);
      else if (p.stroke) doc.lineWidth(p.lw).stroke(p.stroke);
      else if (p.fill) doc.fill(p.fill);
    } else if (p.t === "line") {
      doc.save();
      doc
        .opacity(p.opacity ?? 1)
        .lineWidth(p.lw)
        .strokeColor(p.stroke)
        .lineCap(p.round ? "round" : "butt");
      if (p.dash) doc.dash(2, { space: 1.6 });
      doc.moveTo(p.x1, p.y1).lineTo(p.x2, p.y2).stroke();
      doc.restore();
    } else {
      doc
        .font(p.bold ? "Helvetica-Bold" : "Helvetica")
        .fontSize(p.size)
        .fillColor(p.muted ? GRIS : MARINO);
      const ancho = 60;
      const x0 = p.align === "center" ? p.x - ancho / 2 : p.x;
      doc.text(p.s, x0, p.y - p.size * 0.8, { width: ancho, align: p.align, lineBreak: false });
    }
  });
  doc.restore();
}

export { dibujarVano, dibujarCroquis };

/**
 * Dibuja el croquis de la hoja 2: trazo ink de un solo color, sin cotas ni relleno.
 * @param {object} doc PDFDocument de pdfkit
 * @param {{apertura:string}} vano
 * @param {number} x esquina superior izquierda de la caja
 * @param {number} y esquina superior izquierda de la caja
 * @param {number} w ancho de la caja en puntos
 * @param {number} h alto de la caja en puntos
 */
function dibujarCroquis(doc, vano, x, y, w, h) {
  doc.save();
  croquisPrimitivas(vano, x, y, w, h, 1.1, 10.5).forEach((p) => {
    if (p.t === "rect") {
      doc.rect(p.x, p.y, p.w, p.h).lineWidth(p.lw).strokeColor(MARINO).stroke();
    } else if (p.t === "line") {
      doc.save();
      doc.lineWidth(p.lw).strokeColor(MARINO).lineCap("round");
      if (p.dash) doc.dash(3, { space: 2.4 });
      doc.moveTo(p.x1, p.y1).lineTo(p.x2, p.y2).stroke();
      doc.restore();
    } else {
      doc.font("Helvetica-Bold").fontSize(p.size).fillColor(MARINO);
      doc.text(p.s, p.x - 30, p.y - p.size * 0.8, { width: 60, align: "center", lineBreak: false });
    }
  });
  doc.restore();
}
