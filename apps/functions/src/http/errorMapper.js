// Traduce DomainError, HttpsError y errores inesperados a respuestas HTTP { status, body }.
const { HttpsError } = require("firebase-functions/v2/https");
const { DomainError, ERROR_CODES } = require("../domain/errors");

const DOMAIN_TO_HTTP_STATUS = Object.freeze({
  [ERROR_CODES.VALIDATION]: 400,
  [ERROR_CODES.UNAUTHENTICATED]: 401,
  [ERROR_CODES.PERMISSION_DENIED]: 403,
  [ERROR_CODES.NOT_FOUND]: 404,
  [ERROR_CODES.CONFLICT]: 409,
  [ERROR_CODES.PRECONDITION]: 412,
  [ERROR_CODES.INTERNAL]: 500,
});

const HTTPS_ERROR_TO_HTTP_STATUS = Object.freeze({
  "invalid-argument": 400,
  "unauthenticated": 401,
  "permission-denied": 403,
  "not-found": 404,
  "already-exists": 409,
  "failed-precondition": 412,
  "internal": 500,
});

/**
 * Mapea un error a `{ status, body }` preservando mensajes controlados y ocultando fallos internos.
 * @param {unknown} error
 * @param {{ statusOverrides?: Record<string, number>, internalMessage?: string }} [options]
 * @return {{ status: number, body: { success: false, message: string } }}
 */
function mapHttpError(error, options = {}) {
  const { statusOverrides = {}, internalMessage = "Error interno del servidor." } = options;

  if (error instanceof DomainError) {
    const status =
      statusOverrides[error.code] ??
      DOMAIN_TO_HTTP_STATUS[error.code] ??
      500;
    const message =
      status === 500 && error.code === ERROR_CODES.INTERNAL && !error.message
        ? internalMessage
        : error.message;
    return {
      status,
      body: { success: false, message },
    };
  }

  if (error instanceof HttpsError) {
    const status =
      statusOverrides[error.code] ??
      HTTPS_ERROR_TO_HTTP_STATUS[error.code] ??
      500;
    return {
      status,
      body: { success: false, message: error.message },
    };
  }

  return {
    status: 500,
    body: { success: false, message: internalMessage },
  };
}

module.exports = {
  mapHttpError,
  DOMAIN_TO_HTTP_STATUS,
  HTTPS_ERROR_TO_HTTP_STATUS,
};
