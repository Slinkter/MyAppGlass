// Función HTTP: consulta pública del estado de una solicitud (Contacto o Reclamo).
import { onRequest } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import { ALLOWED_ORIGINS } from "../config/cors";
import { withGuards } from "../guards/withGuards";
import { RATE_LIMITS } from "../config/limits";
import { DomainError } from "../domain/errors";
import { mapHttpError } from "./errorMapper";
import { createStatusRepository } from "../repositories/statusRepository";
import { createStatusService } from "../services/statusService";

/**
 * Función HTTP para consultar estado de una solicitud (Contacto o Reclamo).
 */
export const checkStatus = onRequest(
  {
    timeoutSeconds: 30,
    memory: "256MiB",
    maxInstances: 10,
    cors: ALLOWED_ORIGINS,
  },
  withGuards(
    {
      name: "checkStatus",
      methods: ["GET", "POST"],
      limit: RATE_LIMITS.checkStatus,
      failOpen: true,
    },
    async (request, response, { db }) => {
      // body/query pueden faltar (p. ej. GET sin parámetros): se evita desestructurar undefined.
      const { id } = (request.query && request.query.id ? request.query : request.body) || {};

      try {
        const statusService = createStatusService({ statusRepo: createStatusRepository(db) });
        const data = await statusService.consultarEstadoSolicitud(id);
        response.status(200).json({ success: true, data });
      } catch (error) {
        if (!(error instanceof DomainError)) {
          logger.error("Error en checkStatus:", error);
        }
        const { status, body } = mapHttpError(error, {
          internalMessage: "Error al consultar el estado.",
        });
        response.status(status).json(body);
      }
    },
  ),
);
