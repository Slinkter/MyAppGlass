// Servicio de consulta pública de estado (Contacto y Libro de Reclamaciones).
const { DomainError, ERROR_CODES } = require("../domain/errors");

const COL_CONTACTO = "contact_submissions";
const COL_RECLAMOS = "libro_de_reclamaciones";
const MAX_ID_LENGTH = 200;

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
 * Consulta el estado de una solicitud en `contact_submissions` y `libro_de_reclamaciones`.
 * Acepta códigos antiguos (id de Resend) y nuevos (`GYA-...`, con reintento en mayúsculas).
 * @param {object} db Firestore (Admin SDK)
 * @param {unknown} id código de seguimiento
 * @return {Promise<{ id: string, type: string, status: string, createdAt: unknown, name: string, maskedName: string }>}
 */
async function consultarEstadoSolicitud(db, id) {
  if (!id || typeof id !== "string") {
    throw new DomainError(ERROR_CODES.VALIDATION, "ID de seguimiento requerido.");
  }

  // Un id con "/" o demasiado largo no puede ser un código válido (y rompería el path del documento).
  if (id.length > MAX_ID_LENGTH || id.includes("/")) {
    throw new DomainError(ERROR_CODES.NOT_FOUND, "No se encontró ninguna solicitud con ese código.");
  }

  const candidates = /^gya-/i.test(id) && id.toUpperCase() !== id ? [id, id.toUpperCase()] : [id];
  let doc;
  let type;

  for (const candidate of candidates) {
    doc = await db.collection(COL_CONTACTO).doc(candidate).get();
    type = "Consulta de Contacto";
    if (!doc.exists) {
      doc = await db.collection(COL_RECLAMOS).doc(candidate).get();
      type = "Libro de Reclamaciones";
    }
    if (doc.exists) break;
  }

  if (!doc || !doc.exists) {
    throw new DomainError(ERROR_CODES.NOT_FOUND, "No se encontró ninguna solicitud con ese código.");
  }

  const data = doc.data();
  const maskedName = maskName(data.nombreCompleto || data.name || "");

  return {
    id: doc.id,
    type,
    status: data.status || "RECIBIDO",
    createdAt: data.createdAt?.toDate?.() || data.createdAtIso || null,
    name: maskedName,
    maskedName,
  };
}

module.exports = {
  consultarEstadoSolicitud,
  maskName,
  COL_CONTACTO,
  COL_RECLAMOS,
};
