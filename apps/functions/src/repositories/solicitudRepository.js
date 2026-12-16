// Repositorio de creación y actualización de solicitudes públicas (`contact_submissions` y `libro_de_reclamaciones`).
const { createWithUniqueCode } = require("../adapters/idGenerator");

const COL_CONTACTO = "contact_submissions";
const COL_RECLAMOS = "libro_de_reclamaciones";

/**
 * Crea el repositorio para persistencia de formularios de contacto y reclamos.
 * @param {object} db Firestore (Admin SDK)
 * @return {object}
 */
function createSolicitudRepository(db) {
  function resolveBuilder(dataOrBuilder) {
    return typeof dataOrBuilder === "function" ? dataOrBuilder : (id) => ({ ...dataOrBuilder, id });
  }

  return {
    createContacto(dataOrBuilder, options = {}) {
      return createWithUniqueCode({
        db,
        collection: COL_CONTACTO,
        kind: "CON",
        buildData: resolveBuilder(dataOrBuilder),
        ...options,
      });
    },

    createReclamo(dataOrBuilder, options = {}) {
      return createWithUniqueCode({
        db,
        collection: COL_RECLAMOS,
        kind: "REC",
        buildData: resolveBuilder(dataOrBuilder),
        ...options,
      });
    },

    updateContactoNotifications(code, notifications) {
      return db.collection(COL_CONTACTO).doc(code).update({
        "notifications.admin": notifications.admin,
        "notifications.client": notifications.client,
      });
    },

    updateReclamoNotifications(code, notifications) {
      return db.collection(COL_RECLAMOS).doc(code).update({
        "notifications.admin": notifications.admin,
        "notifications.client": notifications.client,
      });
    },
  };
}

module.exports = {
  createSolicitudRepository,
  COL_CONTACTO,
  COL_RECLAMOS,
};
