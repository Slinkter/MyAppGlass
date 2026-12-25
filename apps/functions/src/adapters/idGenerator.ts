// Adaptador de códigos propios de seguimiento (GYA-REC-AAAA-XXXXXX / GYA-CON-AAAA-XXXXXX).
import crypto from "node:crypto";
import { HttpsError } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sin 0/O/1/I
const SUFFIX_LENGTH = 6;
const MAX_ATTEMPTS = 5;

function limaYear(now) {
  return new Intl.DateTimeFormat("en-US", { timeZone: "America/Lima", year: "numeric" }).format(
    now,
  );
}

/**
 * @param {"REC"|"CON"} kind
 * @param {{ now?: Date, randomInt?: (max: number) => number }} [options] reloj y aleatoriedad inyectables
 */
function generateCode(kind, { now = new Date(), randomInt = crypto.randomInt } = {}) {
  let suffix = "";
  for (let i = 0; i < SUFFIX_LENGTH; i++) suffix += ALPHABET[randomInt(ALPHABET.length)];
  return `GYA-${kind}-${limaYear(now)}-${suffix}`;
}

function isAlreadyExists(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const code = (error as { code?: unknown }).code;
  return code === 6 || code === "already-exists";
}

interface UniqueCodeDbLike {
  collection: (name: string) => {
    doc: (id: string) => {
      create: (data: Record<string, unknown>) => Promise<unknown>;
    };
  };
}

interface CreateWithUniqueCodeOptions {
  db: UniqueCodeDbLike;
  collection: string;
  kind: "REC" | "CON";
  buildData: (code: string) => Record<string, unknown>;
  now?: Date;
  randomInt?: (max: number) => number;
  maxAttempts?: number;
}

/**
 * Crea el documento con `.doc(code).create(...)` (falla si existe). Ante `already-exists`
 * regenera el código, hasta `maxAttempts` intentos. Otros errores se propagan.
 * @param {{ db: object, collection: string, kind: "REC"|"CON", buildData: (code: string) => object,
 *   now?: Date, randomInt?: Function, maxAttempts?: number }} options
 * @returns {Promise<string>} código con el que quedó guardado
 */
async function createWithUniqueCode({
  db,
  collection,
  kind,
  buildData,
  now,
  randomInt,
  maxAttempts = MAX_ATTEMPTS,
}: CreateWithUniqueCodeOptions) {
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const code = generateCode(kind, { now, randomInt });
    try {
      await db.collection(collection).doc(code).create(buildData(code));
      return code;
    } catch (error) {
      if (!isAlreadyExists(error)) throw error;
      logger.warn("ID_COLLISION", { collection, attempt });
    }
  }
  throw new HttpsError(
    "internal",
    "No se pudo generar un código de seguimiento único. Por favor, inténtelo nuevamente.",
  );
}

export { generateCode, createWithUniqueCode, ALPHABET, MAX_ATTEMPTS };
