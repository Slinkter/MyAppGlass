"use strict";

// Hoja A4 del presupuesto formal: debe salir un PDF válido también con muchas líneas.

const zlib = require("node:zlib");
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { renderPresupuestoPdf } = require("../src/templates/presupuestoPdf");
const { GARANTIA_FIJA, joinNotas } = require("../../../packages/shared/src/lib/hoja-presupuesto");

const base = (items) => ({
  numero: "PRES-0001",
  estado: "enviado",
  cliente: {
    fullName: "Constructora Prueba S.A.C.",
    dniRuc: "20123456789",
    contactName: "Ana Ruiz",
    phone: "999888777",
    email: "",
    address: "Av. Prueba 123",
    district: "La Molina",
  },
  items,
  subtotal: 322.46,
  igv: 58.04,
  total: 380.5,
  igvRate: 0.18,
  validezDias: 1,
  enviadoEl: new Date("2026-11-16T15:00:00.000Z"),
  venceEl: { toDate: () => new Date("2026-12-01T15:00:00.000Z") },
  notas: "Medidas por confirmar en obra.",
});

const item = (n) => ({
  descripcion: `Vidrio templado 8 mm incoloro, paño ${n}`,
  tipo: "producto",
  unidad: "m2",
  cantidad: 2.5,
  precioUnitario: 120,
  importe: 300,
});

const paginas = (pdf) => (pdf.toString("latin1").match(/\/Type \/Page\b/g) || []).length;

test("genera un PDF de una página", async () => {
  const pdf = await renderPresupuestoPdf(base([item(1), item(2)]));
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  assert.ok(pdf.length > 1500);
  assert.equal(paginas(pdf), 1);
});

test("con muchas líneas pasa a más páginas sin fallar", async () => {
  const pdf = await renderPresupuestoPdf(base(Array.from({ length: 100 }, (_, i) => item(i + 1))));
  assert.ok(paginas(pdf) >= 2);
});

test("un borrador sin fechas ni notas también se genera", async () => {
  const p = {
    ...base([item(1)]),
    estado: "borrador",
    enviadoEl: null,
    venceEl: null,
    notas: "",
    createdAt: new Date(),
  };
  const pdf = await renderPresupuestoPdf(p);
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
});

test("todas las aperturas se dibujan sin fallar", async () => {
  const aperturas = [
    "fija",
    "corrediza2",
    "corrediza3",
    "corrediza4",
    "fijo_corrediza",
    "proyectante",
    "batiente",
    "ducha",
  ];
  const items = aperturas.map((apertura) => ({
    ...item(1),
    vano: { anchoM: 1.5, altoM: 1.2, apertura },
  }));
  const pdf = await renderPresupuestoPdf(base(items));
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
});

test("dibuja el vano de las ventanas configuradas y sigue siendo un PDF válido", async () => {
  const conVano = {
    ...item(1),
    vano: { anchoM: 2.6, altoM: 1.2, apertura: "corrediza4" },
  };
  const pdf = await renderPresupuestoPdf(base([conVano, item(2)]));
  assert.equal(pdf.subarray(0, 5).toString(), "%PDF-");
  const sinVano = await renderPresupuestoPdf(base([item(1), item(2)]));
  assert.ok(pdf.length > sinVano.length, "el dibujo agrega contenido a la hoja");
});

test("el anexo reparte los croquis de 9 en 9 sin perder ninguno", async () => {
  const conVano = (n) =>
    Array.from({ length: n }, (_, i) => ({
      ...item(i + 1),
      vano: { anchoM: 1.5, altoM: 1.2, apertura: "corrediza2" },
    }));
  const sinAnexo = paginas(await renderPresupuestoPdf(base([item(1), item(2)])));
  assert.ok(
    paginas(await renderPresupuestoPdf(base(conVano(2)))) > sinAnexo,
    "con planos hay hoja de anexo",
  );
  // Cada línea con plano ocupa más alto en la hoja 1; con 13 vanos hay al menos la segunda hoja de anexo más que con 9.
  const nueve = paginas(await renderPresupuestoPdf(base(conVano(9))));
  const trece = paginas(await renderPresupuestoPdf(base(conVano(13))));
  assert.ok(trece >= nueve + 1);
});

test("una línea sin dibujo (baranda) no genera hoja de anexo", async () => {
  const baranda = {
    ...item(1),
    descripcion: "Baranda de vidrio templado, 10 mm",
    vano: { anchoM: 3, altoM: 1, apertura: "fija" },
  };
  assert.equal(
    paginas(await renderPresupuestoPdf(base([baranda]))),
    paginas(await renderPresupuestoPdf(base([item(1)]))),
  );
});

function flujosPagina(pdf) {
  const texto = pdf.toString("latin1");
  return [...texto.matchAll(/stream\r?\n([\s\S]*?)\r?\nendstream/g)]
    .map((m) => {
      try {
        return zlib.inflateSync(Buffer.from(m[1], "latin1")).toString("latin1");
      } catch {
        return "";
      }
    })
    .filter((s) => /\bBT\b/.test(s) && /\bET\b/.test(s));
}

test("cliente vacío, garantía fija 3 meses y términos largos sin solapar firmas ni página vacía", async () => {
  const notasLargas = joinNotas("", {
    plazo:
      "Entre 10 y 15 días hábiles desde la confirmación del adelanto y verificación de medidas finales en obra con acceso libre.",
    garantia: GARANTIA_FIJA,
    pago: "50% de adelanto mediante transferencia BBVA o QR (Yape/Plin) al aprobar y 50% contraentrega al culminar la instalación.",
    comprobante: "Factura",
    anticipoPct: "50",
  });

  const simple = {
    ...base([
      {
        categoria: "otros",
        descripcion: "01 seguro de ventana color negro",
        tipo: "producto",
        unidad: "unidad",
        cantidad: 1,
        precioUnitario: 5,
        importe: 5,
      },
    ]),
    cliente: {},
    subtotal: 4.24,
    igv: 0.76,
    total: 5,
    notas: notasLargas,
  };
  const pdfSimple = await renderPresupuestoPdf(simple);
  assert.equal(pdfSimple.subarray(0, 5).toString(), "%PDF-");
  assert.equal(paginas(pdfSimple), 1);
  assert.equal(pdfSimple.toString("latin1").includes("NaN"), false);

  const largo = {
    ...base(Array.from({ length: 6 }, (_, i) => item(i + 1))),
    cliente: {},
    notas: notasLargas,
  };
  const pdfLargo = await renderPresupuestoPdf(largo);
  assert.equal(pdfLargo.subarray(0, 5).toString(), "%PDF-");
  assert.equal(paginas(pdfLargo), 2);
  assert.equal(pdfLargo.toString("latin1").includes("NaN"), false);

  const flujos = flujosPagina(pdfLargo);
  assert.equal(flujos.length, 2);
  flujos.forEach((f) =>
    assert.ok(f.length > 2000, "cada página tiene contenido real sin hoja vacía al final"),
  );
});

test("hojaAnexo mide subtítulo largo sin solapar croquis ni agregar página extra", async () => {
  const conVanos = Array.from({ length: 9 }, (_, i) => ({
    ...item(i + 1),
    vano: { anchoM: 1.5, altoM: 1.2, apertura: "corrediza2" },
  }));
  const pCorto = base(conVanos);
  const pLargo = {
    ...base(conVanos),
    cliente: {
      ...base(conVanos).cliente,
      fullName:
        "Inmobiliaria y Constructora Los Portales del Sur S.A.C. Proyecto Residencial Etapa II",
    },
  };
  const pdfCorto = await renderPresupuestoPdf(pCorto);
  const pdfLargo = await renderPresupuestoPdf(pLargo);
  assert.equal(paginas(pdfLargo), paginas(pdfCorto));
  assert.equal(pdfLargo.toString("latin1").includes("NaN"), false);
});
