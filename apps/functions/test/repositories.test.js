"use strict";

const { describe, test } = require("node:test");
const assert = require("node:assert/strict");
const { DomainError, ERROR_CODES } = require("../src/domain/errors");
const { createStatusRepository } = require("../src/repositories/statusRepository");
const { createPresupuestoRepository } = require("../src/repositories/presupuestoRepository");
const { createSolicitudRepository } = require("../src/repositories/solicitudRepository");
const { createStorageAdapter, buildDownloadUrl } = require("../src/adapters/storageAdapter");
const { createStatusService } = require("../src/services/statusService");
const { createPresupuestoPdfService } = require("../src/services/presupuestoPdfService");
const { createPresupuestoService } = require("../src/services/presupuestoService");
const { crearFakeDb } = require("./fakeDb");

function crearFakeBucket(bucketName) {
  const guardados = [];
  return {
    name: bucketName,
    guardados,
    file(filePath) {
      return {
        async save(contenido, opciones) {
          guardados.push({ path: filePath, contenido, opciones });
        },
      };
    },
  };
}

describe("statusRepository", () => {
  test("findById busca en contact_submissions y luego en libro_de_reclamaciones", async () => {
    const db = crearFakeDb()
      .sembrar("contact_submissions", "GYA-CON-2026-AAA111", {
        nombreCompleto: "Luis Pérez",
        status: "RECIBIDO",
      })
      .sembrar("libro_de_reclamaciones", "GYA-REC-2026-BBB222", {
        nombreCompleto: "Ana Díaz",
        status: "EN_PROCESO",
      });

    const repo = createStatusRepository(db);

    const contacto = await repo.findById("GYA-CON-2026-AAA111");
    assert.deepEqual(contacto, {
      id: "GYA-CON-2026-AAA111",
      source: "contacto",
      data: { nombreCompleto: "Luis Pérez", status: "RECIBIDO" },
    });

    const reclamo = await repo.findById("GYA-REC-2026-BBB222");
    assert.deepEqual(reclamo, {
      id: "GYA-REC-2026-BBB222",
      source: "reclamo",
      data: { nombreCompleto: "Ana Díaz", status: "EN_PROCESO" },
    });

    assert.equal(await repo.findById("NO-EXISTE"), null);
  });

  test("findByCandidates evalúa candidatos en orden y devuelve el primero existente", async () => {
    const db = crearFakeDb().sembrar("contact_submissions", "GYA-CON-2026-ABC123", {
      nombreCompleto: "María Soto",
      status: "RECIBIDO",
    });

    const repo = createStatusRepository(db);
    const encontrado = await repo.findByCandidates(["gya-con-2026-abc123", "GYA-CON-2026-ABC123"]);
    assert.equal(encontrado.id, "GYA-CON-2026-ABC123");
    assert.equal(encontrado.source, "contacto");

    assert.equal(await repo.findByCandidates(["NO-1", "NO-2"]), null);
  });
});

describe("presupuestoRepository", () => {
  test("lectura y escritura directa de presupuestos, clientes y productos", async () => {
    const db = crearFakeDb()
      .sembrar("clientes", "cli-1", { fullName: "Cliente Uno", isActive: true })
      .sembrar("productos", "prod-1", { sku: "SKU-1", isActive: true });

    const repo = createPresupuestoRepository(db);

    assert.deepEqual(await repo.getCliente("cli-1"), { fullName: "Cliente Uno", isActive: true });
    assert.equal(await repo.getCliente("cli-missing"), null);
    assert.deepEqual(await repo.getProducto("prod-1"), { sku: "SKU-1", isActive: true });
    assert.equal(await repo.getProducto("prod-missing"), null);
    assert.equal(await repo.getPresupuesto("PRES-0001"), null);

    await repo.setPresupuesto("PRES-0001", { numero: "PRES-0001", estado: "borrador", total: 100 });
    await repo.setPresupuesto("PRES-0001", { pdf: { version: 1 } }, { merge: true });

    assert.deepEqual(await repo.getPresupuesto("PRES-0001"), {
      numero: "PRES-0001",
      estado: "borrador",
      total: 100,
      pdf: { version: 1 },
    });
  });

  test("runInTransaction genera correlativos secuenciales y revierte ante fallo", async () => {
    const db = crearFakeDb();
    const repo = createPresupuestoRepository(db);

    const n1 = await repo.runInTransaction(async (txRepo) => {
      const numero = await txRepo.nextCorrelativo();
      txRepo.setPresupuesto(numero, { numero, estado: "borrador" });
      return numero;
    });
    const n2 = await repo.runInTransaction(async (txRepo) => {
      const numero = await txRepo.nextCorrelativo();
      txRepo.setPresupuesto(numero, { numero, estado: "borrador" });
      return numero;
    });

    assert.equal(n1, "PRES-0001");
    assert.equal(n2, "PRES-0002");
    assert.equal(db.almacen.get("contadores/presupuestos-formales").seq, 2);

    await assert.rejects(
      repo.runInTransaction(async (txRepo) => {
        await txRepo.nextCorrelativo();
        throw new Error("fallo simulado");
      }),
      { message: "fallo simulado" },
    );
    assert.equal(db.almacen.get("contadores/presupuestos-formales").seq, 2);
  });

  test("nextCorrelativo lanza DomainError INTERNAL si el número ya existe", async () => {
    const db = crearFakeDb().sembrar("presupuestos", "PRES-0001", { numero: "PRES-0001" });
    const repo = createPresupuestoRepository(db);

    await assert.rejects(
      repo.runInTransaction((txRepo) => txRepo.nextCorrelativo()),
      (err) => err instanceof DomainError && err.code === ERROR_CODES.INTERNAL,
    );
    assert.equal(db.almacen.has("contadores/presupuestos-formales"), false);
  });
});

describe("solicitudRepository", () => {
  test("crea solicitudes con código único y actualiza notificaciones", async () => {
    const almacen = new Map();
    const updates = [];
    const db = {
      collection(col) {
        return {
          doc(id) {
            const ruta = `${col}/${id}`;
            return {
              async create(datos) {
                if (almacen.has(ruta)) {
                  throw Object.assign(new Error("exists"), { code: "already-exists" });
                }
                almacen.set(ruta, datos);
              },
              async update(patch) {
                updates.push({ ruta, patch });
              },
            };
          },
        };
      },
    };

    const repo = createSolicitudRepository(db);
    const conCode = await repo.createContacto((id) => ({ id, name: "Carlos" }), {
      randomInt: () => 0,
    });
    const recCode = await repo.createReclamo({ nombreCompleto: "Elena" }, { randomInt: () => 1 });

    assert.match(conCode, /^GYA-CON-\d{4}-[A-Z2-9]{6}$/);
    assert.match(recCode, /^GYA-REC-\d{4}-[A-Z2-9]{6}$/);
    assert.equal(almacen.get(`contact_submissions/${conCode}`).name, "Carlos");
    assert.equal(almacen.get(`libro_de_reclamaciones/${recCode}`).id, recCode);

    await repo.updateContactoNotifications(conCode, {
      admin: { status: "SENT" },
      client: { status: "SENT" },
    });
    await repo.updateReclamoNotifications(recCode, {
      admin: { status: "SENT" },
      client: { status: "FAILED" },
    });
    assert.equal(updates.length, 2);
    assert.equal(updates[0].ruta, `contact_submissions/${conCode}`);
    assert.equal(updates[1].ruta, `libro_de_reclamaciones/${recCode}`);
  });
});

describe("storageAdapter", () => {
  test("sube buffer PDF con token de descarga y construye downloadUrl", async () => {
    const bucket = crearFakeBucket("gya-app-4c8a9.firebasestorage.app");
    const adapter = createStorageAdapter(bucket, { generateToken: () => "token-fijo-123" });
    const content = Buffer.from("%PDF-1.4\ntest");

    const res = await adapter.uploadPdf({
      path: "presupuestos/PRES-0001/PRES-0001-v1.pdf",
      content,
      filename: "PRES-0001.pdf",
    });

    assert.equal(res.path, "presupuestos/PRES-0001/PRES-0001-v1.pdf");
    assert.equal(res.token, "token-fijo-123");
    assert.equal(
      res.downloadUrl,
      "https://firebasestorage.googleapis.com/v0/b/gya-app-4c8a9.firebasestorage.app/o/presupuestos%2FPRES-0001%2FPRES-0001-v1.pdf?alt=media&token=token-fijo-123",
    );
    assert.equal(bucket.guardados.length, 1);
    assert.equal(bucket.guardados[0].opciones.contentType, "application/pdf");
    assert.equal(bucket.guardados[0].opciones.resumable, false);
    assert.equal(
      bucket.guardados[0].opciones.metadata.contentDisposition,
      'inline; filename="PRES-0001.pdf"',
    );
    assert.equal(
      bucket.guardados[0].opciones.metadata.metadata.firebaseStorageDownloadTokens,
      "token-fijo-123",
    );
  });

  test("buildDownloadUrl retorna null si falta bucketName", () => {
    assert.equal(buildDownloadUrl(undefined, "a/b.pdf", "tok"), null);
  });
});

describe("DI directa en servicios con factories", () => {
  test("createStatusService funciona con statusRepo mockeado", async () => {
    const statusService = createStatusService({
      statusRepo: {
        async findByCandidates(candidates) {
          assert.deepEqual(candidates, ["gya-con-2026-aaaaaa", "GYA-CON-2026-AAAAAA"]);
          return {
            id: "GYA-CON-2026-AAAAAA",
            source: "contacto",
            data: {
              nombreCompleto: "Pedro Ramos",
              status: "ATENDIDO",
              createdAtIso: "2026-12-01T00:00:00.000Z",
            },
          };
        },
      },
    });

    const out = await statusService.consultarEstadoSolicitud("gya-con-2026-aaaaaa");
    assert.equal(out.id, "GYA-CON-2026-AAAAAA");
    assert.equal(out.type, "Consulta de Contacto");
    assert.equal(out.maskedName, "Pe*** Ra***");
  });

  test("createPresupuestoPdfService y createPresupuestoService aceptan repos/adapters inyectados", async () => {
    const db = crearFakeDb().sembrar("clientes", "cli-1", {
      fullName: "Cliente DI",
      dniRuc: "20123456789",
      isActive: true,
    });
    const presupuestoRepo = createPresupuestoRepository(db);
    const presupuestoService = createPresupuestoService({ presupuestoRepo });

    const creado = await presupuestoService.guardarPresupuesto(
      {
        clienteId: "cli-1",
        items: [
          {
            descripcion: "Servicio DI",
            tipo: "servicio",
            unidad: "servicio",
            cantidad: 1,
            precioUnitario: 118,
          },
        ],
        validezDias: 1,
      },
      { uid: "admin-di" },
      new Date("2026-12-16T10:00:00.000Z"),
    );
    assert.equal(creado.numero, "PRES-0001");

    const bucket = crearFakeBucket("gya-bucket");
    const storageAdapter = createStorageAdapter(bucket);
    const generarPdf = createPresupuestoPdfService({
      presupuestoRepo,
      storageAdapter,
      renderPdf: async () => Buffer.from("%PDF-di"),
    });

    const pdf = await generarPdf(
      { numero: "PRES-0001" },
      { uid: "admin-di" },
      new Date("2026-12-16T11:00:00.000Z"),
    );
    assert.deepEqual(pdf, { path: "presupuestos/PRES-0001/PRES-0001-v1.pdf", version: 1 });
  });
});
