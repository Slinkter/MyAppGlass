// Servicio de generación del PDF formal de presupuesto: lee, versiona, renderiza, sube a Storage y guarda metadatos.
const { DomainError, ERROR_CODES } = require("../domain/errors");
const { validarEntrada } = require("../guards/requireAdmin");
const { generarPdfInputSchema } = require("../shared/presupuesto-schema");
const { renderPresupuestoPdf } = require("../templates/presupuestoPdf");
const { createPresupuestoRepository } = require("../repositories/presupuestoRepository");
const { createStorageAdapter } = require("../adapters/storageAdapter");

/**
 * Factory del servicio de generación de PDF de presupuesto formal.
 * @param {{ presupuestoRepo: object, storageAdapter: object, renderPdf?: Function }} deps
 * @return {Function}
 */
function createPresupuestoPdfService({ presupuestoRepo, storageAdapter, renderPdf = renderPresupuestoPdf }) {
  return async function generarPdf(entrada, actor, ahora = new Date()) {
    const { numero } = validarEntrada(generarPdfInputSchema, entrada);

    const presupuesto = await presupuestoRepo.getPresupuesto(numero);
    if (!presupuesto) {
      throw new DomainError(ERROR_CODES.NOT_FOUND, `No existe el presupuesto ${numero}.`);
    }

    const version = (presupuesto.pdf && Number(presupuesto.pdf.version) ? Number(presupuesto.pdf.version) : 0) + 1;
    const path = `presupuestos/${numero}/${numero}-v${version}.pdf`;

    const contenido = await renderPdf(presupuesto);
    await storageAdapter.uploadPdf({
      path,
      content: contenido,
      filename: `${numero}.pdf`,
    });

    await presupuestoRepo.setPresupuesto(
      numero,
      { pdf: { path, version, generadoEl: ahora }, actualizadoPor: actor.uid },
      { merge: true }
    );
    return { path, version };
  };
}

/**
 * Genera y almacena una nueva versión del PDF de un presupuesto formal.
 * Soporta DI directa (`{ presupuestoRepo, storageAdapter, renderPdf }`) o legacy (`{ db, bucket, renderPdf }`).
 * @param {{ db?: object, bucket?: object, presupuestoRepo?: object, storageAdapter?: object, renderPdf?: Function }} deps
 * @param {unknown} entrada `{ numero }`
 * @param {{ uid: string }} actor administrador que genera el PDF
 * @param {Date} [ahora]
 * @return {Promise<{ path: string, version: number }>}
 */
async function generarPresupuestoPdf(deps, entrada, actor, ahora = new Date()) {
  const {
    db,
    bucket,
    presupuestoRepo = createPresupuestoRepository(db),
    storageAdapter = createStorageAdapter(bucket),
    renderPdf = renderPresupuestoPdf,
  } = deps || {};

  const serviceFn = createPresupuestoPdfService({ presupuestoRepo, storageAdapter, renderPdf });
  return serviceFn(entrada, actor, ahora);
}

module.exports = { createPresupuestoPdfService, generarPresupuestoPdf };
