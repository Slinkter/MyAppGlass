// Función HTTP: Contacto General y Cotizaciones.
const { onRequest } = require("firebase-functions/v2/https");
const logger = require("firebase-functions/logger");
const admin = require("firebase-admin");
const { ALLOWED_ORIGINS } = require("../config/cors");
const { withGuards } = require("../guards/withGuards");
const { RATE_LIMITS } = require("../config/limits");
const { ERROR_CODES } = require("../domain/errors");
const { mapHttpError } = require("./errorMapper");
const { sendContactEmailLogic } = require("../services/contactoService");

const HTTP_ERROR_OVERRIDES = {
  "failed-precondition": 500,
  [ERROR_CODES.PRECONDITION]: 500,
};

/**
 * Función HTTP para procesar Contacto General y Cotizaciones.
 */
exports.submitContacto = onRequest(
  {
    timeoutSeconds: 60,
    memory: "256MiB",
    maxInstances: 10,
    secrets: ["RESEND_API_KEY", "ADMIN_EMAIL", "RECAPTCHA_SECRET_KEY"],
    cors: ALLOWED_ORIGINS,
  },
  withGuards({ name: "submitContacto", methods: ["POST"], limit: RATE_LIMITS.submitContacto, failOpen: false }, async (request, response, { clientIp }) => {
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
  })
);
