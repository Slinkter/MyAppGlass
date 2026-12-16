// Functions callables del panel /admin: presupuestos formales y rol de administrador.
// Todas exigen sesión con custom claim role=admin (requireAdmin).
const { onCall } = require("firebase-functions/v2/https");
const logger = require("firebase-functions/logger");
const admin = require("firebase-admin");
const { ALLOWED_ORIGINS } = require("../config/cors");
const { requireAdmin } = require("../guards/requireAdmin");
const { guardarPresupuesto, cambiarEstadoPresupuesto, cambiarEtapaPresupuesto } = require("../services/presupuestoService");
const { generarPresupuestoPdf } = require("../services/presupuestoPdfService");
const { setAdminRole } = require("../services/adminRoleService");
const { mapCallableError } = require("./errorMapper");

const OPCIONES = { timeoutSeconds: 60, memory: "256MiB", maxInstances: 10, cors: ALLOWED_ORIGINS };

/** Traduce DomainError/HttpsError y oculta cualquier error inesperado tras registrarlo. */
async function ejecutar(nombre, fn) {
  try {
    return await fn();
  } catch (error) {
    throw mapCallableError(error, { nombre, logger });
  }
}

exports.guardarPresupuesto = onCall(OPCIONES, (request) =>
  ejecutar("guardarPresupuesto", () => {
    const actor = requireAdmin(request);
    return guardarPresupuesto(admin.firestore(), request.data, actor);
  })
);

exports.cambiarEstadoPresupuesto = onCall(OPCIONES, (request) =>
  ejecutar("cambiarEstadoPresupuesto", () => {
    const actor = requireAdmin(request);
    return cambiarEstadoPresupuesto(admin.firestore(), request.data, actor);
  })
);

exports.cambiarEtapaPresupuesto = onCall(OPCIONES, (request) =>
  ejecutar("cambiarEtapaPresupuesto", () => {
    const actor = requireAdmin(request);
    return cambiarEtapaPresupuesto(admin.firestore(), request.data, actor);
  })
);

exports.generarPresupuestoPdf = onCall({ ...OPCIONES, memory: "512MiB" }, (request) =>
  ejecutar("generarPresupuestoPdf", () => {
    const actor = requireAdmin(request);
    return generarPresupuestoPdf({ db: admin.firestore(), bucket: admin.storage().bucket() }, request.data, actor);
  })
);

exports.setAdminRole = onCall(OPCIONES, (request) =>
  ejecutar("setAdminRole", () => {
    const actor = requireAdmin(request);
    return setAdminRole({ auth: admin.auth(), db: admin.firestore() }, request.data, actor);
  })
);
