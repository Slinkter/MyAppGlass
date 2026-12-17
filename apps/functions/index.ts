// Punto de entrada: inicializa Firebase Admin y exporta las funciones HTTP y callables.
import admin from "firebase-admin";
import { submitReclamo } from "./src/http/submitReclamo";
import { submitContacto } from "./src/http/submitContacto";
import { checkStatus } from "./src/http/checkStatus";
import {
  guardarPresupuesto,
  cambiarEstadoPresupuesto,
  cambiarEtapaPresupuesto,
  generarPresupuestoPdf,
  setAdminRole,
} from "./src/callable/presupuestos";

admin.initializeApp();

export {
  submitReclamo,
  submitContacto,
  checkStatus,
  // Callables del panel /admin (exigen custom claim role=admin).
  guardarPresupuesto,
  cambiarEstadoPresupuesto,
  cambiarEtapaPresupuesto,
  generarPresupuestoPdf,
  setAdminRole,
};
