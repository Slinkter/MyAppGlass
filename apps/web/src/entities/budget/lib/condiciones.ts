/**
 * @file condiciones.ts
 * @description Plazo, garantía y forma de pago se escriben a mano en la hoja y viajan dentro de `notas`
 * (el contrato de las functions no tiene campos propios). Este módulo los junta y los separa.
 * @module entities/budget/lib
 */

export interface Condiciones {
  plazo: string;
  garantia: string;
  pago: string;
}

const MARCA = "[CONDICIONES]";
const ETIQUETAS: [keyof Condiciones, string][] = [
  ["plazo", "Plazo de instalación"],
  ["garantia", "Garantía"],
  ["pago", "Forma de pago"],
];

export const emptyCondiciones = (): Condiciones => ({ plazo: "", garantia: "", pago: "" });

/** Une las notas con las condiciones; sin condiciones escritas devuelve solo las notas. */
export function joinNotas(notas: string, cond: Condiciones): string {
  const base = notas.trim();
  const lineas = ETIQUETAS.filter(([k]) => cond[k].trim() !== "").map(([k, etiqueta]) => `${etiqueta}: ${cond[k].trim().replace(/\s*\n\s*/g, " ")}`);
  if (lineas.length === 0) return base;
  return `${base}${base ? "\n\n" : ""}${MARCA}\n${lineas.join("\n")}`;
}

/** Separa lo guardado en `notas` en notas libres y condiciones. */
export function splitNotas(raw: string | undefined | null): { notas: string; condiciones: Condiciones } {
  const texto = raw ?? "";
  const i = texto.indexOf(MARCA);
  if (i < 0) return { notas: texto.trim(), condiciones: emptyCondiciones() };
  const condiciones = emptyCondiciones();
  texto
    .slice(i + MARCA.length)
    .split("\n")
    .forEach((linea) => {
      const par = ETIQUETAS.find(([, etiqueta]) => linea.startsWith(`${etiqueta}:`));
      if (par) condiciones[par[0]] = linea.slice(par[1].length + 1).trim();
    });
  return { notas: texto.slice(0, i).trim(), condiciones };
}
