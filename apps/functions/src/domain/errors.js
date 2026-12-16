// Errores de dominio desacoplados de la capa de transporte (HTTP / Callable).

const ERROR_CODES = Object.freeze({
  VALIDATION: "VALIDATION",
  NOT_FOUND: "NOT_FOUND",
  PRECONDITION: "PRECONDITION",
  PERMISSION_DENIED: "PERMISSION_DENIED",
  UNAUTHENTICATED: "UNAUTHENTICATED",
  CONFLICT: "CONFLICT",
  INTERNAL: "INTERNAL",
});

class DomainError extends Error {
  /**
   * @param {string} code código de ERROR_CODES
   * @param {string} message mensaje seguro para exponer al cliente
   * @param {unknown} [details] contexto adicional (no se expone por defecto en respuestas genéricas)
   */
  constructor(code, message, details) {
    super(message);
    this.name = "DomainError";
    this.code = code;
    if (details !== undefined) {
      this.details = details;
    }
  }
}

module.exports = { DomainError, ERROR_CODES };
