// Repositorio de consulta pública de estado (Contacto y Libro de Reclamaciones).
const COL_CONTACTO = "contact_submissions";
const COL_RECLAMOS = "libro_de_reclamaciones";

/**
 * Crea el repositorio de lectura para consultas de estado por código de seguimiento.
 * @param {object} db Firestore (Admin SDK)
 * @return {{ findById: Function, findByCandidates: Function }}
 */
function createStatusRepository(db) {
  /**
   * Busca una solicitud por ID exacto en `contact_submissions` y luego en `libro_de_reclamaciones`.
   * @param {string} id
   * @return {Promise<{ id: string, source: "contacto" | "reclamo", data: object } | null>}
   */
  async function findById(id) {
    const contactoSnap = await db.collection(COL_CONTACTO).doc(id).get();
    if (contactoSnap.exists) {
      return { id: contactoSnap.id, source: "contacto", data: contactoSnap.data() };
    }

    const reclamoSnap = await db.collection(COL_RECLAMOS).doc(id).get();
    if (reclamoSnap.exists) {
      return { id: reclamoSnap.id, source: "reclamo", data: reclamoSnap.data() };
    }

    return null;
  }

  /**
   * Busca la primera coincidencia evaluando una lista ordenada de IDs candidatos.
   * @param {string | string[]} candidates
   * @return {Promise<{ id: string, source: "contacto" | "reclamo", data: object } | null>}
   */
  async function findByCandidates(candidates) {
    const list = Array.isArray(candidates) ? candidates : [candidates];
    for (const candidate of list) {
      const found = await findById(candidate);
      if (found) return found;
    }
    return null;
  }

  return {
    findById,
    findByCandidates,
  };
}

module.exports = {
  createStatusRepository,
  COL_CONTACTO,
  COL_RECLAMOS,
};
