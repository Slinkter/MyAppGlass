// Servicio de consulta pública de estado (Contacto y Libro de Reclamaciones).
import { DomainError, ERROR_CODES } from "../domain/errors";
import {
  createStatusRepository,
  COL_CONTACTO,
  COL_RECLAMOS,
} from "../repositories/statusRepository";

const MAX_ID_LENGTH = 200;

const SUBMISSION_TYPE_LABELS = Object.freeze({
  contacto: "Consulta de Contacto",
  reclamo: "Libro de Reclamaciones",
});

/**
 * Ofuscación de PII (Ley N° 29733) para proteger la privacidad en consultas públicas.
 * @param {string} rawName
 * @return {string}
 */
function maskName(rawName) {
  if (!rawName) return "Usuario Registrado";
  return rawName
    .trim()
    .split(/\s+/)
    .map((part) => (part.length <= 2 ? part.charAt(0) + "*" : part.slice(0, 2) + "***"))
    .join(" ");
}

/**
 * Factory del servicio de consulta de estado con repositorio inyectado.
 * @param {{ statusRepo: { findByCandidates: Function } }} deps
 * @return {{ consultarEstadoSolicitud: Function }}
 */
function createStatusService({ statusRepo }) {
  /**
   * Consulta el estado de una solicitud en `contact_submissions` y `libro_de_reclamaciones`.
   * Acepta códigos antiguos (id de Resend) y nuevos (`GYA-...`, con reintento en mayúsculas).
   * @param {unknown} id código de seguimiento
   * @return {Promise<{ id: string, type: string, status: string, createdAt: unknown, name: string, maskedName: string }>}
   */
  async function consultarEstadoSolicitud(id) {
    if (!id || typeof id !== "string") {
      throw new DomainError(ERROR_CODES.VALIDATION, "ID de seguimiento requerido.");
    }

    // Un id con "/" o demasiado largo no puede ser un código válido (y rompería el path del documento).
    if (id.length > MAX_ID_LENGTH || id.includes("/")) {
      throw new DomainError(
        ERROR_CODES.NOT_FOUND,
        "No se encontró ninguna solicitud con ese código.",
      );
    }

    const candidates = /^gya-/i.test(id) && id.toUpperCase() !== id ? [id, id.toUpperCase()] : [id];
    const found = await statusRepo.findByCandidates(candidates);

    if (!found) {
      throw new DomainError(
        ERROR_CODES.NOT_FOUND,
        "No se encontró ninguna solicitud con ese código.",
      );
    }

    const data = found.data || {};
    const type = SUBMISSION_TYPE_LABELS[found.source] || found.type || "Consulta de Contacto";
    const maskedName = maskName(data.nombreCompleto || data.name || "");

    return {
      id: found.id,
      type,
      status: data.status || "RECIBIDO",
      createdAt: data.createdAt?.toDate?.() || data.createdAtIso || null,
      name: maskedName,
      maskedName,
    };
  }

  return { consultarEstadoSolicitud };
}

/**
 * Consulta el estado de una solicitud delegando al factory con `createStatusRepository(db)`.
 * @param {object} db Firestore (Admin SDK)
 * @param {unknown} id código de seguimiento
 * @return {Promise<{ id: string, type: string, status: string, createdAt: unknown, name: string, maskedName: string }>}
 */
async function consultarEstadoSolicitud(db, id) {
  const statusRepo = createStatusRepository(db);
  return createStatusService({ statusRepo }).consultarEstadoSolicitud(id);
}

export { createStatusService, consultarEstadoSolicitud, maskName, COL_CONTACTO, COL_RECLAMOS };
