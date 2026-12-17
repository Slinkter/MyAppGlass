"use strict";

const { describe, test } = require("node:test");
const assert = require("node:assert/strict");
const { DomainError, ERROR_CODES } = require("../src/domain/errors");
const { generarPresupuestoPdf } = require("../src/services/presupuestoPdfService");
const { crearFakeDb } = require("./fakeDb");

function crearFakeBucket() {
  const guardados = [];
  return {
    guardados,
    file(path) {
      return {
        async save(contenido, opciones) {
          guardados.push({ path, contenido, opciones });
        },
      };
    },
  };
}

const ACTOR = { uid: "admin-1" };
const AHORA = new Date("2026-12-16T18:00:00.000Z");

describe("presupuestoPdfService", () => {
  test("rechaza número inválido con HttpsError invalid-argument", async () => {
    const db = crearFakeDb();
    const bucket = crearFakeBucket();
    await assert.rejects(
      generarPresupuestoPdf(
        { db, bucket, renderPdf: async () => Buffer.from("%PDF-") },
        { numero: "MAL" },
        ACTOR,
        AHORA,
      ),
      { code: "invalid-argument" },
    );
  });

  test("lanza DomainError NOT_FOUND cuando el presupuesto no existe", async () => {
    const db = crearFakeDb();
    const bucket = crearFakeBucket();
    await assert.rejects(
      generarPresupuestoPdf(
        { db, bucket, renderPdf: async () => Buffer.from("%PDF-") },
        { numero: "PRES-0099" },
        ACTOR,
        AHORA,
      ),
      (err) => err instanceof DomainError && err.code === ERROR_CODES.NOT_FOUND,
    );
  });

  test("calcula version + 1, sube el PDF a Storage y actualiza metadatos en Firestore", async () => {
    const db = crearFakeDb().sembrar("presupuestos", "PRES-0001", {
      numero: "PRES-0001",
      estado: "borrador",
      pdf: { version: 2, path: "presupuestos/PRES-0001/PRES-0001-v2.pdf" },
    });
    const bucket = crearFakeBucket();
    const bufferFalso = Buffer.from("%PDF-1.4\nfake");

    const res = await generarPresupuestoPdf(
      { db, bucket, renderPdf: async () => bufferFalso },
      { numero: "PRES-0001" },
      ACTOR,
      AHORA,
    );

    assert.deepEqual(res, { path: "presupuestos/PRES-0001/PRES-0001-v3.pdf", version: 3 });
    assert.equal(bucket.guardados.length, 1);
    assert.equal(bucket.guardados[0].path, "presupuestos/PRES-0001/PRES-0001-v3.pdf");
    assert.equal(bucket.guardados[0].contenido, bufferFalso);
    assert.equal(bucket.guardados[0].opciones.contentType, "application/pdf");
    assert.equal(
      bucket.guardados[0].opciones.metadata.contentDisposition,
      'inline; filename="PRES-0001.pdf"',
    );
    assert.ok(bucket.guardados[0].opciones.metadata.metadata.firebaseStorageDownloadTokens);

    const doc = db.almacen.get("presupuestos/PRES-0001");
    assert.deepEqual(doc.pdf, {
      path: "presupuestos/PRES-0001/PRES-0001-v3.pdf",
      version: 3,
      generadoEl: AHORA,
    });
    assert.equal(doc.actualizadoPor, "admin-1");
  });

  test("inicia en versión 1 cuando el presupuesto no tiene PDF previo", async () => {
    const db = crearFakeDb().sembrar("presupuestos", "PRES-0002", {
      numero: "PRES-0002",
      estado: "borrador",
      pdf: null,
    });
    const bucket = crearFakeBucket();

    const res = await generarPresupuestoPdf(
      { db, bucket, renderPdf: async () => Buffer.from("%PDF-") },
      { numero: "PRES-0002" },
      ACTOR,
      AHORA,
    );

    assert.deepEqual(res, { path: "presupuestos/PRES-0002/PRES-0002-v1.pdf", version: 1 });
  });
});
