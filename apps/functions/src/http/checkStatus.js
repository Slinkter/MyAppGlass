// Función HTTP: consulta pública del estado de una solicitud (Contacto o Reclamo).
const { onRequest } = require("firebase-functions/v2/https");
const logger = require("firebase-functions/logger");
const { ALLOWED_ORIGINS } = require("../config/cors");
const { withGuards } = require("../guards/withGuards");
const { RATE_LIMITS } = require("../config/limits");
const { DomainError } = require("../domain/errors");
const { mapHttpError } = require("./errorMapper");
const { createStatusRepository } = require("../repositories/statusRepository");
const { createStatusService } = require("../services/statusService");

/**
 * Función HTTP para consultar estado de una solicitud (Contacto o Reclamo).
 */
exports.checkStatus = onRequest(
  {
    timeoutSeconds: 30,
    memory: "256MiB",
    maxInstances: 10,
    cors: ALLOWED_ORIGINS,
  },
  withGuards({ name: "checkStatus", methods: ["GET", "POST"], limit: RATE_LIMITS.checkStatus, failOpen: true }, async (request, response, { db }) => {
    // body/query pueden faltar (p. ej. GET sin parámetros): se evita desestructurar undefined.
    const { id } = ((request.query && request.query.id) ? request.query : request.body) || {};

    try {
      const statusService = createStatusService({ statusRepo: createStatusRepository(db) });
      const data = await statusService.consultarEstadoSolicitud(id);
      response.status(200).json({ success: true, data });
    } catch (error) {
      if (!(error instanceof DomainError)) {
        logger.error("Error en checkStatus:", error);
      }
      const { status, body } = mapHttpError(error, { internalMessage: "Error al consultar el estado." });
      response.status(status).json(body);
    }
  })
);
