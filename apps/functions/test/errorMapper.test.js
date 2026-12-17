"use strict";

const { describe, test } = require("node:test");
const assert = require("node:assert/strict");
const { HttpsError } = require("firebase-functions/v2/https");
const { DomainError, ERROR_CODES } = require("../src/domain/errors");
const { mapHttpError } = require("../src/http/errorMapper");
const { toHttpsError, mapCallableError } = require("../src/callable/errorMapper");
const { consultarEstadoSolicitud, maskName } = require("../src/services/statusService");
const { crearFakeDb } = require("./fakeDb");

describe("DomainError y ERROR_CODES", () => {
  test("conserva code, message y details opcional", () => {
    const err = new DomainError(ERROR_CODES.VALIDATION, "Dato inválido", { campo: "id" });
    assert.ok(err instanceof Error);
    assert.ok(err instanceof DomainError);
    assert.equal(err.name, "DomainError");
    assert.equal(err.code, "VALIDATION");
    assert.equal(err.message, "Dato inválido");
    assert.deepEqual(err.details, { campo: "id" });
  });
});

describe("http/errorMapper", () => {
  test("traduce cada DomainError a su código HTTP esperado", () => {
    const casos = [
      [ERROR_CODES.VALIDATION, 400],
      [ERROR_CODES.UNAUTHENTICATED, 401],
      [ERROR_CODES.PERMISSION_DENIED, 403],
      [ERROR_CODES.NOT_FOUND, 404],
      [ERROR_CODES.CONFLICT, 409],
      [ERROR_CODES.PRECONDITION, 412],
      [ERROR_CODES.INTERNAL, 500],
    ];
    for (const [code, expectedStatus] of casos) {
      const res = mapHttpError(new DomainError(code, `msg-${code}`, { secret: "x" }));
      assert.equal(res.status, expectedStatus);
      assert.deepEqual(res.body, { success: false, message: `msg-${code}` });
    }
  });

  test("traduce HttpsError incluyendo failed-precondition (412) y not-found (404)", () => {
    assert.deepEqual(mapHttpError(new HttpsError("failed-precondition", "Falta estado")), {
      status: 412,
      body: { success: false, message: "Falta estado" },
    });
    assert.deepEqual(mapHttpError(new HttpsError("not-found", "No existe")), {
      status: 404,
      body: { success: false, message: "No existe" },
    });
    assert.deepEqual(mapHttpError(new HttpsError("invalid-argument", "Malo")), {
      status: 400,
      body: { success: false, message: "Malo" },
    });
    assert.deepEqual(mapHttpError(new HttpsError("permission-denied", "Prohibido")), {
      status: 403,
      body: { success: false, message: "Prohibido" },
    });
  });

  test("respeta statusOverrides para preservar contratos específicos", () => {
    const res = mapHttpError(
      new HttpsError("failed-precondition", "Configuración de servidor incompleta."),
      {
        statusOverrides: { "failed-precondition": 500 },
      },
    );
    assert.equal(res.status, 500);
    assert.deepEqual(res.body, {
      success: false,
      message: "Configuración de servidor incompleta.",
    });
  });

  test("oculta errores inesperados bajo internalMessage", () => {
    const res = mapHttpError(new Error("DB password leaked"), {
      internalMessage: "Fallo genérico.",
    });
    assert.equal(res.status, 500);
    assert.deepEqual(res.body, { success: false, message: "Fallo genérico." });
  });
});

describe("callable/errorMapper", () => {
  test("traduce DomainError a HttpsError equivalente", () => {
    const casos = [
      [ERROR_CODES.VALIDATION, "invalid-argument"],
      [ERROR_CODES.UNAUTHENTICATED, "unauthenticated"],
      [ERROR_CODES.PERMISSION_DENIED, "permission-denied"],
      [ERROR_CODES.NOT_FOUND, "not-found"],
      [ERROR_CODES.CONFLICT, "already-exists"],
      [ERROR_CODES.PRECONDITION, "failed-precondition"],
      [ERROR_CODES.INTERNAL, "internal"],
    ];
    for (const [domainCode, httpsCode] of casos) {
      const mapped = toHttpsError(new DomainError(domainCode, `m-${domainCode}`, { k: 1 }));
      assert.ok(mapped instanceof HttpsError);
      assert.equal(mapped.code, httpsCode);
      assert.equal(mapped.message, `m-${domainCode}`);
      assert.deepEqual(mapped.details, { k: 1 });
    }
  });

  test("re-devuelve HttpsError existente sin modificarlo", () => {
    const original = new HttpsError("not-found", "No hallado");
    assert.equal(toHttpsError(original), original);
  });

  test("mapCallableError oculta errores inesperados y llama a logger.error", () => {
    const logs = [];
    const fakeLogger = { error: (...args) => logs.push(args) };
    const mapped = mapCallableError(new Error("Crash interno"), {
      nombre: "testFn",
      logger: fakeLogger,
    });
    assert.ok(mapped instanceof HttpsError);
    assert.equal(mapped.code, "internal");
    assert.equal(mapped.message, "No se pudo completar la operación. Inténtelo nuevamente.");
    assert.equal(logs.length, 1);
    assert.ok(logs[0][0].includes("testFn"));
  });

  test("mapCallableError no registra DomainError ni HttpsError controlados", () => {
    const logs = [];
    const fakeLogger = { error: (...args) => logs.push(args) };
    const mapped = mapCallableError(new DomainError(ERROR_CODES.NOT_FOUND, "No existe"), {
      nombre: "testFn",
      logger: fakeLogger,
    });
    assert.equal(mapped.code, "not-found");
    assert.equal(logs.length, 0);
  });
});

describe("statusService", () => {
  test("enmascara nombres y lanza DomainError en entradas inválidas o inexistentes", async () => {
    assert.equal(maskName(""), "Usuario Registrado");
    assert.equal(maskName("Al Bo"), "A* B*");
    assert.equal(maskName("Juan Pérez"), "Ju*** Pé***");

    const db = crearFakeDb().sembrar("contact_submissions", "GYA-CON-2026-111111", {
      nombreCompleto: "Elena Torres",
      status: "RECIBIDO",
      createdAtIso: "2026-02-01T12:00:00.000Z",
    });

    await assert.rejects(consultarEstadoSolicitud(db, ""), { code: ERROR_CODES.VALIDATION });
    await assert.rejects(consultarEstadoSolicitud(db, "a/b"), { code: ERROR_CODES.NOT_FOUND });
    await assert.rejects(consultarEstadoSolicitud(db, "GYA-CON-2026-000000"), {
      code: ERROR_CODES.NOT_FOUND,
    });

    const ok = await consultarEstadoSolicitud(db, "gya-con-2026-111111");
    assert.equal(ok.id, "GYA-CON-2026-111111");
    assert.equal(ok.type, "Consulta de Contacto");
    assert.equal(ok.maskedName, "El*** To***");
  });
});
