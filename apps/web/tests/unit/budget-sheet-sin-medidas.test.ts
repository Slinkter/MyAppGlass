import { describe, expect, it } from "vitest";
import { sinMedidas } from "@gya/shared/lib/vano-dibujo";
import { budgetWhatsappText, layoutBudgetSheet, type BudgetSheetData } from "@/entities/budget";

const data: BudgetSheetData = {
  numero: "PRES-0001",
  estado: "enviado",
  fecha: new Date(),
  validezDias: 15,
  cliente: null,
  items: [
    {
      descripcion: "Ventana corrediza Nova 2,60 × 1,20 m, vidrio incoloro, perfil negro",
      unidad: "unidad",
      cantidad: 1,
      precioUnitario: 748.8,
      importe: 748.8,
      vano: { anchoM: 2.6, altoM: 1.2, apertura: "corrediza4" },
    },
  ],
  subtotal: 634.58,
  igv: 114.22,
  igvRate: 0.18,
  total: 748.8,
  notas: "",
};

describe("hoja del cliente sin medidas", () => {
  it("quita medidas del texto", () => {
    expect(sinMedidas("Ventana Nova 1,20 × 2,10 m, vidrio gris")).toBe("Ventana Nova, vidrio gris");
  });
  it("ninguna página ni el texto de WhatsApp contienen las medidas", () => {
    const pages = layoutBudgetSheet(data);
    expect(pages.length).toBe(2); // texto + esquemas
    const textos = pages.flat().flatMap((p) => (p.t === "text" ? [p.s] : []));
    expect(textos.join(" ")).not.toMatch(/2,60|1,20|2\.60/);
    expect(budgetWhatsappText(data)).not.toMatch(/2,60|1,20/);
  });
});
