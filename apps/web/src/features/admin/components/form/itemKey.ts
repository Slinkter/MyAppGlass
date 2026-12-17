let sequence = 0;

/** Clave estable para filas editables (preguntas, especificaciones, fichas) sin tocar el modelo. */
export function createItemKey(prefix = "item"): string {
  sequence += 1;
  return `${prefix}-${sequence}`;
}
