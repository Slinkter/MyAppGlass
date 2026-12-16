// Servicio de generación del PDF formal de presupuesto: lee, versiona, renderiza, sube a Storage y guarda metadatos.
const crypto = require("node:crypto");
const { DomainError, ERROR_CODES } = require("../domain/errors");
const { validarEntrada } = require("../guards/requireAdmin");
const { generarPdfInputSchema } = require("../shared/presupuesto-schema");
const { renderPresupuestoPdf } = require("../templates/presupuestoPdf");
const { COL_PRESUPUESTOS } = require("./presupuestoService");

/**
 * Genera y almacena una nueva versión del PDF de un presupuesto formal.
 * @param {{ db: object, bucket: object, renderPdf?: Function }} deps
 * @param {unknown} entrada `{ numero }`
 * @param {{ uid: string }} actor administrador que genera el PDF
 * @param {Date} [ahora]
 * @return {Promise<{ path: string, version: number }>}
 */
async function generarPresupuestoPdf({ db, bucket, renderPdf = renderPresupuestoPdf }, entrada, actor, ahora = new Date()) {
  const { numero } = validarEntrada(generarPdfInputSchema, entrada);

  const ref = db.collection(COL_PRESUPUESTOS).doc(numero);
  const snap = await ref.get();
  if (!snap.exists) {
    throw new DomainError(ERROR_CODES.NOT_FOUND, `No existe el presupuesto ${numero}.`);
  }

  const presupuesto = snap.data();
  const version = (presupuesto.pdf && Number(presupuesto.pdf.version) ? Number(presupuesto.pdf.version) : 0) + 1;
  const path = `presupuestos/${numero}/${numero}-v${version}.pdf`;

  const contenido = await renderPdf(presupuesto);
  await bucket.file(path).save(contenido, {
    resumable: false,
    contentType: "application/pdf",
    metadata: {
      cacheControl: "private, max-age=0",
      contentDisposition: `inline; filename="${numero}.pdf"`,
      // Token de descarga: permite que el panel obtenga el enlace con getDownloadURL.
      metadata: { firebaseStorageDownloadTokens: crypto.randomUUID() },
    },
  });

  await ref.set({ pdf: { path, version, generadoEl: ahora }, actualizadoPor: actor.uid }, { merge: true });
  return { path, version };
}

module.exports = { generarPresupuestoPdf };
