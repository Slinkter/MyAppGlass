import { describe, expect, it } from "vitest";
import { parseOrder } from "@/features/admin/components/budgets/parseOrder";

const EJEMPLO =
  "Cliente Rosa Ejemplo, Av. Ficticia 450, La Molina. Ventana sistema Nova corrediza de 1.20 x 1.45 para la cocina, aluminio negro, vidrio incoloro 6 mm, 180 soles. Mampara de baño 0.90 x 1.90 templado 8 mm, 650 soles. Instalación en 5 días.";

describe("parseOrder", () => {
  const r = parseOrder(EJEMPLO);

  it("separa cliente y dirección sin cortar 'Av.'", () => {
    expect(r.cliente).toBe("Rosa Ejemplo");
    expect(r.direccion).toBe("Av. Ficticia 450, La Molina");
  });

  it("lee las dos líneas con medidas y precio unitario", () => {
    expect(r.items).toHaveLength(2);
    expect(r.items[0]).toMatchObject({ precio: 180, cantidad: 1, vano: { anchoM: 1.2, altoM: 1.45, apertura: "corrediza2" } });
    expect(r.items[1]).toMatchObject({ precio: 650, vano: { anchoM: 0.9, altoM: 1.9 } });
  });

  it("arma la descripción con sistema, ambiente, color y vidrio", () => {
    expect(r.items[0].descripcion).toContain("Ventana Nova");
    expect(r.items[0].descripcion).toContain("1,20 × 1,45 m");
    expect(r.items[0].descripcion).toContain("para cocina");
    expect(r.items[0].descripcion).toContain("aluminio negro");
    expect(r.items[0].descripcion).toContain("incoloro");
  });

  it("toma el plazo de instalación sin crear una línea", () => {
    expect(r.plazo).toBe("5 días");
  });

  it("no adivina la apertura: pone paño fijo y avisa", () => {
    expect(r.items[1].vano?.apertura).toBe("fija");
    expect(r.avisos.join(" ")).toMatch(/no se indicó la apertura/i);
  });
});

describe("parseOrder: lo que falta se avisa, no se inventa", () => {
  it("sin precio deja null y avisa", () => {
    const r = parseOrder("Ventana corrediza 1.5 x 1.2");
    expect(r.items[0].precio).toBeNull();
    expect(r.avisos.join(" ")).toMatch(/no se dijo el precio/i);
  });

  it("sin medidas no crea dibujo", () => {
    const r = parseOrder("Mampara templada, 500 soles");
    expect(r.items[0].vano).toBeUndefined();
    expect(r.avisos.join(" ")).toMatch(/ancho × alto/);
  });

  it("entiende cantidad, 4 hojas y servicios con precio", () => {
    const r = parseOrder("Dos ventanas corredizas 4 hojas de 2.60 x 1.20, 900 soles. Instalación 300 soles");
    expect(r.items[0]).toMatchObject({ cantidad: 2, precio: 900, vano: { apertura: "corrediza4" } });
    expect(r.items[1]).toMatchObject({ tipo: "servicio", precio: 300 });
  });

  it("texto sin productos avisa", () => {
    expect(parseOrder("hola").avisos[0]).toMatch(/No encontré productos/);
  });
});
