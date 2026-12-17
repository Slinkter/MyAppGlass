// Functions callables del panel /admin: presupuestos formales y rol de administrador.
// Todas exigen sesión con custom claim role=admin (requireAdmin).
import { onCall } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import admin from "firebase-admin";
import { ALLOWED_ORIGINS } from "../config/cors";
import { requireAdmin } from "../guards/requireAdmin";
import { createPresupuestoRepository } from "../repositories/presupuestoRepository";
import { createStorageAdapter } from "../adapters/storageAdapter";
import { createPresupuestoService } from "../services/presupuestoService";
import { createPresupuestoPdfService } from "../services/presupuestoPdfService";
import { createAdminRoleService } from "../services/adminRoleService";
import { mapCallableError } from "./errorMapper";

const OPCIONES = {
  timeoutSeconds: 60,
  memory: "256MiB" as const,
  maxInstances: 10,
  cors: ALLOWED_ORIGINS,
};

/** Traduce DomainError/HttpsError y oculta cualquier error inesperado tras registrarlo. */
async function ejecutar(nombre, fn) {
  try {
    return await fn();
  } catch (error) {
    throw mapCallableError(error, { nombre, logger });
  }
}

export const guardarPresupuesto = onCall(OPCIONES, (request) =>
  ejecutar("guardarPresupuesto", () => {
    const actor = requireAdmin(request);
    const service = createPresupuestoService({
      presupuestoRepo: createPresupuestoRepository(admin.firestore()),
    });
    return service.guardarPresupuesto(request.data, actor);
  }),
);

export const cambiarEstadoPresupuesto = onCall(OPCIONES, (request) =>
  ejecutar("cambiarEstadoPresupuesto", () => {
    const actor = requireAdmin(request);
    const service = createPresupuestoService({
      presupuestoRepo: createPresupuestoRepository(admin.firestore()),
    });
    return service.cambiarEstadoPresupuesto(request.data, actor);
  }),
);

export const cambiarEtapaPresupuesto = onCall(OPCIONES, (request) =>
  ejecutar("cambiarEtapaPresupuesto", () => {
    const actor = requireAdmin(request);
    const service = createPresupuestoService({
      presupuestoRepo: createPresupuestoRepository(admin.firestore()),
    });
    return service.cambiarEtapaPresupuesto(request.data, actor);
  }),
);

export const generarPresupuestoPdf = onCall({ ...OPCIONES, memory: "512MiB" as const }, (request) =>
  ejecutar("generarPresupuestoPdf", () => {
    const actor = requireAdmin(request);
    const generarPdf = createPresupuestoPdfService({
      presupuestoRepo: createPresupuestoRepository(admin.firestore()),
      storageAdapter: createStorageAdapter(admin.storage().bucket()),
    });
    return generarPdf(request.data, actor);
  }),
);

export const setAdminRole = onCall(OPCIONES, (request) =>
  ejecutar("setAdminRole", () => {
    const actor = requireAdmin(request);
    const service = createAdminRoleService({ auth: admin.auth(), db: admin.firestore() });
    return service.setAdminRole(request.data, actor);
  }),
);
