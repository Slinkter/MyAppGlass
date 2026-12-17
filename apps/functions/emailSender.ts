// Shim de compatibilidad: re-exporta la lógica de servicios (la implementación vive en src/services).
import { sendEmailLogic } from "./src/services/reclamoService";
import { sendContactEmailLogic } from "./src/services/contactoService";

export { sendEmailLogic, sendContactEmailLogic };
