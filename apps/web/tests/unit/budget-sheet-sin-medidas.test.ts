import { describe, expect, it } from "vitest";
import { sinMedidas, vanoEsquema } from "@gya/shared/lib/vano-dibujo";
import { budgetWhatsappText, buildSheetModel, type BudgetSheetData } from "@/entities/budget";

const item = (n: number, extra: Partial<BudgetSheetData["items"][number]> = {}): BudgetSheetData["items"][number] => ({
  descripcion: `Ventana corrediza Nova ${n},60 × 1,20 m, vidrio incoloro, perfil negro`,
  unidad: "unidad",
  cantidad: 1,
  precioUnitario: 100,
  importe: 100,
  vano: { anchoM: 2.6, altoM: 1.2, apertura: "corrediza4" },
  ...extra,
});

const data = (items: BudgetSheetData["items"]): BudgetSheetData => ({
  numero: "PRES-0001",
  estado: "enviado",
  fecha: new Date(),
  validezDias: 1,
  cliente: null,
  items,
  subtotal: 84.75,
  igv: 15.25,
  igvRate: 0.18,
  total: 100,
  notas: "",
});

describe("hoja del cliente sin medidas", () => {
  it("quita medidas del texto", () => {
    expect(sinMedidas("Ventana Nova 1,20 × 2,10 m, vidrio gris")).toBe("Ventana Nova, vidrio gris");
  });

  it("ni la hoja 1, ni el anexo, ni el texto de WhatsApp contienen medidas", () => {
    const d = data([item(2)]);
    const m = buildSheetModel(d);
    const textos = JSON.stringify([m.items, m.croquis.map((pg) => pg.map((c) => [c.codigo, c.titulo, c.detalle]))]);
    expect(textos).not.toMatch(/2,60|1,20|2\.60|1\.20/);
    expect(budgetWhatsappText(d)).not.toMatch(/2,60|1,20/);
  });

  it("el dibujo va solo en el anexo y con proporción nominal, no con las medidas reales", () => {
    const real = { anchoM: 1.37, altoM: 1.52, apertura: "corrediza2" };
    const m = buildSheetModel(data([item(1, { descripcion: "Ventana corrediza Nova, vidrio incoloro", vano: real })]));
    expect(m.items[0]).not.toHaveProperty("vano");
    expect(m.croquis.flat()).toHaveLength(1);
    expect(vanoEsquema(m.croquis[0][0].vano)).toMatchObject({ apertura: "corrediza2", anchoM: 1.6, altoM: 1 });
  });

  it("la hoja 1 no lleva precio unitario: solo cantidad e importe", () => {
    const m = buildSheetModel(data([item(1, { cantidad: 2, precioUnitario: 77, importe: 154 })]));
    expect(Object.keys(m.items[0]).sort()).toEqual(["cantidad", "detalle", "importe", "n", "titulo"]);
    expect(JSON.stringify(m.items[0])).not.toContain("77");
  });
});

describe("anexo de croquis", () => {
  it("con 8 vanos caben en una sola hoja de anexo sin perder ninguno", () => {
    const m = buildSheetModel(data(Array.from({ length: 8 }, (_, i) => item(i + 1))));
    expect(m.croquis.map((pg) => pg.length)).toEqual([8]);
    expect(m.hojas).toBe(2);
  });

  it("con 13 vanos sigue en otra hoja: 9 + 4", () => {
    const m = buildSheetModel(data(Array.from({ length: 13 }, (_, i) => item(i + 1))));
    expect(m.croquis.map((pg) => pg.length)).toEqual([9, 4]);
    expect(m.hojas).toBe(3);
    expect(new Set(m.croquis.flat().map((c) => c.codigo)).size).toBe(13);
  });

  it("las líneas sin dibujo (baranda, techo...) no generan tarjeta pero sí cuentan en la hoja 1", () => {
    const m = buildSheetModel(data([item(1), item(2, { descripcion: "Baranda de vidrio templado", vano: { anchoM: 3, altoM: 1, apertura: "fija" } })]));
    expect(m.items).toHaveLength(2);
    expect(m.croquis.flat()).toHaveLength(1);
  });

  it("el código usa letra por tipo y número de línea", () => {
    const m = buildSheetModel(data([item(1), item(2, { descripcion: "Mampara de baño", vano: { anchoM: 1, altoM: 2, apertura: "ducha" } })]));
    expect(m.croquis.flat().map((c) => c.codigo)).toEqual(["V-01", "M-02"]);
  });
});

describe("anticipo y términos", () => {
  it("50 % por defecto y recalcula con otro porcentaje", () => {
    const d = data([item(1)]);
    d.total = 830;
    expect(buildSheetModel(d)).toMatchObject({ anticipo: 415, finiquito: 415 });
    d.condiciones = { plazo: "", garantia: "1 año", pago: "", comprobante: "Factura", anticipoPct: "40" };
    const m = buildSheetModel(d);
    expect(m).toMatchObject({ anticipo: 332, finiquito: 498, comprobante: "Factura" });
    expect(m.terms[0]).toContain("24 horas");
    expect(m.terms[1]).toContain("1 año");
  });
});
