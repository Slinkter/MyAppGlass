// Función HTTP: Contacto General y Cotizaciones.
import { onRequest } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import admin from "firebase-admin";
import { ALLOWED_ORIGINS } from "../config/cors";
import { withGuards } from "../guards/withGuards";
import { RATE_LIMITS } from "../config/limits";
import { ERROR_CODES } from "../domain/errors";
import { mapHttpError } from "./errorMapper";
import { sendContactEmailLogic } from "../services/contactoService";

const HTTP_ERROR_OVERRIDES = {
  "failed-precondition": 500,
  [ERROR_CODES.PRECONDITION]: 500,
};

/**
 * Función HTTP para procesar Contacto General y Cotizaciones.
 */
export const submitContacto = onRequest(
  {
    timeoutSeconds: 60,
    memory: "256MiB",
    maxInstances: 10,
    secrets: ["RESEND_API_KEY", "ADMIN_EMAIL", "RECAPTCHA_SECRET_KEY"],
    cors: ALLOWED_ORIGINS,
  },
  withGuards(
    {
      name: "submitContacto",
      methods: ["POST"],
      limit: RATE_LIMITS.submitContacto,
      failOpen: false,
    },
    async (request, response, { clientIp }) => {
      try {
        const result = await sendContactEmailLogic(request.body, admin, clientIp);
        response.status(200).json({
          success: true,
          message: "Consulta enviada exitosamente.",
          data: result,
        });
      } catch (error) {
        logger.error("Error en submitContacto:", error);
        const { status, body } = mapHttpError(error, { statusOverrides: HTTP_ERROR_OVERRIDES });
        response.status(status).json(body);
      }
    },
  ),
);
