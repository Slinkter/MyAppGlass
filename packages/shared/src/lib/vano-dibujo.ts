/**
 * @file vano-dibujo.ts
 * @description Dibujo 2D (vista de frente) de un vano para la hoja A4 del presupuesto: marco del color
 * del perfil, hojas con su vidrio, manijas y reflejo, igual que el esquema del cotizador.
 * Devuelve primitivas (rectángulos, líneas y textos; la `y` del texto es la línea base) en las unidades
 * del llamador: la hoja web las pinta en SVG (mm) y la function del PDF en pdfkit (pt).
 * No usa separadores numéricos ni imports relativos: se copia a functions con `pnpm run shared:sync`.
 */

export interface VanoDibujoInput {
  anchoM: number;
  altoM: number;
  /** fija, corrediza2, corrediza3, corrediza4, fijo_corrediza, proyectante, batiente, ducha. */
  apertura: string;
  /** negro (por defecto), mate, blanco, madera, champagne. */
  perfil?: string;
  /** incoloro (por defecto), bronce, gris. */
  vidrio?: string;
}

export type VanoPrimitiva =
  | { t: "rect"; x: number; y: number; w: number; h: number; fill?: string; stroke?: string; lw: number; rx?: number }
  | { t: "line"; x1: number; y1: number; x2: number; y2: number; stroke: string; lw: number; dash?: boolean; round?: boolean; opacity?: number }
  | { t: "text"; x: number; y: number; s: string; size: number; bold?: boolean; align: "left" | "center" | "right"; muted?: boolean };

const PERFILES: Record<string, string> = {
  negro: "#171717",
  mate: "#9E9E9E",
  blanco: "#EAEAEA",
  madera: "#6E4726",
  champagne: "#B59E7A",
};

const VIDRIOS: Record<string, { fill: string; stroke: string }> = {
  incoloro: { fill: "#EBF5FA", stroke: "#BCE0F0" },
  bronce: { fill: "#F2E8DC", stroke: "#D9C3AB" },
  gris: { fill: "#E2E5E8", stroke: "#BAC1C7" },
};

const medida = (n: number): string => n.toFixed(2).replace(".", ",");

/** Proporción nominal por apertura: el esquema que ve el cliente no delata las medidas reales. */
const NOMINAL: Record<string, [number, number]> = {
  fija: [1.4, 1],
  corrediza2: [1.6, 1],
  corrediza3: [2.1, 1],
  corrediza4: [2.6, 1],
  fijo_corrediza: [1.5, 1],
  proyectante: [1.2, 1],
  batiente: [0.8, 1.9],
  ducha: [1.6, 1.9],
};

/** Mismo vano con proporciones nominales de su apertura (para la hoja del cliente). */
export function vanoEsquema<T extends VanoDibujoInput>(vano: T): T {
  const [anchoM, altoM] = NOMINAL[vano.apertura] ?? [1.4, 1];
  return { ...vano, anchoM, altoM };
}

/** Quita del texto las medidas tipo "1,20 × 2,10 m" (el cliente no debe verlas). */
export function sinMedidas(texto: string): string {
  return String(texto)
    .replace(/\s*\b\d+(?:[.,]\d+)?\s*(?:cm|mm|m)?\s*[x×X]\s*\d+(?:[.,]\d+)?\s*(?:cm|mm|m)\b/g, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+,/g, ",")
    .trim();
}

/**
 * @param vano medidas, apertura y colores
 * @param x esquina superior izquierda de la caja disponible
 * @param y esquina superior izquierda de la caja disponible
 * @param w ancho de la caja
 * @param h alto de la caja
 * @param pt unidades del llamador que mide un punto tipográfico (pdfkit: 1; SVG en mm: 0.3528)
 */
export function vanoPrimitivas(
  vano: VanoDibujoInput,
  x: number,
  y: number,
  w: number,
  h: number,
  pt: number,
  conMedidas = false
): VanoPrimitiva[] {
  const reservaAlto = conMedidas ? 11 * pt : 0;
  const reservaAncho = conMedidas ? 16 * pt : 0;
  const ancho0 = vano.anchoM > 0 ? vano.anchoM : 1;
  const alto0 = vano.altoM > 0 ? vano.altoM : 1;
  const escala = Math.min((w - reservaAncho) / ancho0, (h - reservaAlto) / alto0);
  const aw = ancho0 * escala;
  const ah = alto0 * escala;
  const x0 = x + (w - reservaAncho - aw) / 2;
  const y0 = y + (h - reservaAlto - ah) / 2;

  const perfil = PERFILES[vano.perfil ?? "negro"] ?? PERFILES.negro;
  const vidrio = VIDRIOS[vano.vidrio ?? "incoloro"] ?? VIDRIOS.incoloro;
  const marco = Math.max(1.1 * pt, Math.min(aw, ah) * 0.06); // grosor del marco exterior
  const hoja = marco * 0.55; // grosor del marco de cada hoja
  const out: VanoPrimitiva[] = [];

  // Marco exterior: el trazo se dibuja hacia adentro del vano.
  out.push({ t: "rect", x: x0 + marco / 2, y: y0 + marco / 2, w: aw - marco, h: ah - marco, stroke: perfil, lw: marco });
  const ix = x0 + marco;
  const iy = y0 + marco;
  const iw = aw - marco * 2;
  const ih = ah - marco * 2;

  const vidrioHoja = (rx: number, ry: number, rw: number, rh: number) => {
    out.push({ t: "rect", x: rx + hoja / 2, y: ry + hoja / 2, w: rw - hoja, h: rh - hoja, fill: vidrio.fill, stroke: perfil, lw: hoja });
    // Reflejo sutil del vidrio
    out.push({
      t: "line",
      x1: rx + rw * 0.22,
      y1: ry + rh * 0.2,
      x2: rx + rw * 0.4,
      y2: ry + rh * 0.62,
      stroke: vidrio.stroke,
      lw: Math.max(0.5 * pt, hoja * 0.5),
      round: true,
      opacity: 0.8,
    });
  };
  const manija = (cx: number, cy: number, alto: number) =>
    out.push({ t: "rect", x: cx - hoja * 0.6, y: cy - alto / 2, w: hoja * 1.2, h: alto, fill: perfil, lw: 0, rx: hoja * 0.6 });
  const trazo = (ax: number, ay: number, bx: number, by: number, rx: number, ry: number, rw: number, rh: number) =>
    out.push({
      t: "line",
      x1: rx + rw * ax,
      y1: ry + rh * ay,
      x2: rx + rw * bx,
      y2: ry + rh * by,
      stroke: perfil,
      lw: Math.max(0.4 * pt, hoja * 0.35),
      dash: true,
      opacity: 0.85,
    });

  /** N hojas en fila dentro del área; las de `moviles` llevan manija hacia el centro del vano. */
  const hojas = (rx: number, ry: number, rw: number, rh: number, n: number, moviles: number[]) => {
    const ancho = rw / n;
    for (let i = 0; i < n; i++) {
      vidrioHoja(rx + ancho * i, ry, ancho, rh);
      if (moviles.includes(i)) {
        const haciaDerecha = i < n / 2;
        manija(rx + ancho * (haciaDerecha ? i + 1 : i) + (haciaDerecha ? -hoja * 2.2 : hoja * 2.2), ry + rh * 0.5, Math.min(rh * 0.28, 6 * pt));
      }
    }
  };

  switch (vano.apertura) {
    case "corrediza2":
      hojas(ix, iy, iw, ih, 2, [1]);
      break;
    case "corrediza3":
      hojas(ix, iy, iw, ih, 3, [1, 2]);
      break;
    case "corrediza4":
      hojas(ix, iy, iw, ih, 4, [1, 2]);
      break;
    case "fijo_corrediza": {
      const alto = ih * 0.3;
      vidrioHoja(ix, iy, iw, alto);
      out.push({ t: "line", x1: ix, y1: iy + alto, x2: ix + iw, y2: iy + alto, stroke: perfil, lw: marco * 0.8 });
      hojas(ix, iy + alto, iw, ih - alto, 2, [1]);
      break;
    }
    case "proyectante":
      vidrioHoja(ix, iy, iw, ih);
      trazo(0, 1, 0.5, 0, ix, iy, iw, ih);
      trazo(1, 1, 0.5, 0, ix, iy, iw, ih);
      break;
    case "batiente":
      vidrioHoja(ix, iy, iw, ih);
      trazo(1, 0, 0, 0.5, ix, iy, iw, ih);
      trazo(1, 1, 0, 0.5, ix, iy, iw, ih);
      manija(ix + iw - hoja * 2.4, iy + ih * 0.5, Math.min(ih * 0.28, 6 * pt));
      break;
    case "ducha": {
      const fijo = iw * 0.45;
      vidrioHoja(ix, iy, fijo, ih);
      vidrioHoja(ix + fijo, iy, iw - fijo, ih);
      trazo(0, 0, 1, 0.5, ix + fijo, iy, iw - fijo, ih);
      trazo(0, 1, 1, 0.5, ix + fijo, iy, iw - fijo, ih);
      manija(ix + fijo + hoja * 2.4, iy + ih * 0.5, Math.min(ih * 0.28, 6 * pt));
      break;
    }
    default:
      vidrioHoja(ix, iy, iw, ih); // fija
  }

  if (conMedidas) {
    out.push({ t: "text", x: x0 + aw / 2, y: y0 + ah + 8 * pt, s: `${medida(ancho0)} m`, size: 6.5, align: "center", muted: true });
    out.push({ t: "text", x: x0 + aw + 3 * pt, y: y0 + ah / 2 + 2.3 * pt, s: medida(alto0), size: 6.5, align: "left", muted: true });
  }
  return out;
}
