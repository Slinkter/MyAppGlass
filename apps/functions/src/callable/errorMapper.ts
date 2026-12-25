// Traduce DomainError a HttpsError y deja pasar HttpsError existentes en callables.
import { HttpsError } from "firebase-functions/v2/https";
import { DomainError, ERROR_CODES } from "../domain/errors";

const DOMAIN_TO_HTTPS_CODE = Object.freeze({
  [ERROR_CODES.VALIDATION]: "invalid-argument",
  [ERROR_CODES.UNAUTHENTICATED]: "unauthenticated",
  [ERROR_CODES.PERMISSION_DENIED]: "permission-denied",
  [ERROR_CODES.NOT_FOUND]: "not-found",
  [ERROR_CODES.CONFLICT]: "already-exists",
  [ERROR_CODES.PRECONDITION]: "failed-precondition",
  [ERROR_CODES.INTERNAL]: "internal",
});

const DEFAULT_INTERNAL_MESSAGE = "No se pudo completar la operación. Inténtelo nuevamente.";

/**
 * Convierte DomainError a HttpsError; re-devuelve HttpsError; oculta cualquier otro error como `internal`.
 * @param {unknown} error
 * @param {string} [internalMessage]
 * @return {HttpsError}
 */
function toHttpsError(error, internalMessage = DEFAULT_INTERNAL_MESSAGE) {
  if (error instanceof HttpsError) {
    return error;
  }

  if (error instanceof DomainError) {
    const code = DOMAIN_TO_HTTPS_CODE[error.code] || "internal";
    if (error.details !== undefined) {
      return new HttpsError(code, error.message, error.details);
    }
    return new HttpsError(code, error.message);
  }

  return new HttpsError("internal", internalMessage);
}

/**
 * Registra errores no controlados y retorna un HttpsError seguro para el cliente.
 * @param {unknown} error
 * @param {{ nombre?: string, logger?: { error: Function }, internalMessage?: string }} [options]
 * @return {HttpsError}
 */
function mapCallableError(
  error: unknown,
  options: {
    nombre?: string;
    logger?: { error: (...args: unknown[]) => void };
    internalMessage?: string;
  } = {},
) {
  const { nombre = "callable", logger, internalMessage = DEFAULT_INTERNAL_MESSAGE } = options;
  if (!(error instanceof HttpsError) && !(error instanceof DomainError)) {
    if (logger) logger.error(`Error en ${nombre}:`, error);
  }
  return toHttpsError(error, internalMessage);
}

export { toHttpsError, mapCallableError, DOMAIN_TO_HTTPS_CODE };
