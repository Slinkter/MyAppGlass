/* eslint-disable */
// GENERADO desde packages/shared/src/lib/vano-dibujo.ts. No editar: correr `pnpm run shared:sync`.
"use strict";
/**
 * @file vano-dibujo.ts
 * @description Dibujo 2D tipo plano arquitectónico (elevación técnica) de un vano para la hoja A4
 * del presupuesto: doble línea de marco/hoja, letra F en paños fijos, flechas de deslizamiento en
 * hojas corredizas y líneas discontinuas de abatimiento/proyección.
 * Devuelve primitivas (rectángulos, líneas y textos; la `y` del texto es la línea base) en las
 * unidades del llamador: la hoja web las pinta en SVG (mm) y la function del PDF en pdfkit (pt).
 * No usa separadores numéricos ni imports relativos: se copia a functions con `pnpm run shared:sync`.
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.vanoEsquema = vanoEsquema;
exports.sinMedidas = sinMedidas;
exports.vanoPrimitivas = vanoPrimitivas;
exports.sinDibujo = sinDibujo;
exports.partirDescripcion = partirDescripcion;
exports.codigoVano = codigoVano;
exports.croquisPrimitivas = croquisPrimitivas;
/** Paleta de tinta arquitectónica (plano técnico CAD sobre papel blanco). */
const TINTA = "#0B1F4B";
const TINTA_MEDIA = "#334A73";
const COTA = "#5B6573";
const MARCO_FILL = "#F7F9FB";
const CRISTAL_FILL = "#FFFFFF";
const medida = (n) => n.toFixed(2).replace(".", ",");
/** Proporción nominal por apertura: el esquema que ve el cliente no delata las medidas reales. */
const NOMINAL = {
    fija: [1.4, 1],
    corrediza2: [1.6, 1],
    corrediza3: [2.1, 1],
    corrediza4: [2.6, 1],
    fijo_corrediza: [1.5, 1.1],
    proyectante: [1.2, 1],
    batiente: [0.85, 1.9],
    ducha: [1.55, 1.9],
};
/** Mismo vano con proporciones nominales de su apertura (para la hoja del cliente). */
function vanoEsquema(vano) {
    const [anchoM, altoM] = NOMINAL[vano.apertura] ?? [1.4, 1];
    return { ...vano, anchoM, altoM };
}
/** Quita del texto las medidas tipo "1,20 × 2,10 m", "1.80 x 1.20" o "ancho 1.80" (el cliente no debe verlas). */
function sinMedidas(texto) {
    return String(texto)
        .replace(/\s*\b\d+(?:[.,]\d+)?\s*(?:cm|mm|m)?\s*[x×X]\s*\d+(?:[.,]\d+)?\s*(?:cm|mm|m)?\b/g, "")
        .replace(/\s*\b(?:ancho|alto|largo)\s*(?:de\s*)?:?\s*\d+(?:[.,]\d+)?\s*(?:cm|mm|m)?\b/gi, "")
        .replace(/\s{2,}/g, " ")
        .replace(/\s+,/g, ",")
        .trim();
}
/**
 * Genera las primitivas de un plano arquitectónico 2D en elevación.
 * @param vano medidas, apertura y colores
 * @param x esquina superior izquierda de la caja disponible
 * @param y esquina superior izquierda de la caja disponible
 * @param w ancho de la caja
 * @param h alto de la caja
 * @param pt unidades del llamador que mide un punto tipográfico (pdfkit: 1; SVG en mm: 0.3528)
 * @param conMedidas si es true, añade cotas arquitectónicas (solo editor interno, nunca hoja cliente)
 */
function vanoPrimitivas(vano, x, y, w, h, pt, conMedidas = false) {
    const reservaAlto = conMedidas ? 14 * pt : 2 * pt;
    const reservaAncho = conMedidas ? 20 * pt : 2 * pt;
    const ancho0 = vano.anchoM > 0 ? vano.anchoM : 1;
    const alto0 = vano.altoM > 0 ? vano.altoM : 1;
    const escala = Math.min((w - reservaAncho) / ancho0, (h - reservaAlto) / alto0);
    const aw = ancho0 * escala;
    const ah = alto0 * escala;
    const x0 = x + (w - reservaAncho - aw) / 2;
    const y0 = y + (h - reservaAlto - ah) / 2;
    const marco = Math.max(1.4 * pt, Math.min(aw, ah) * 0.045);
    const hoja = Math.max(0.9 * pt, marco * 0.58);
    const lwGrueso = Math.max(0.95 * pt, 1.05 * pt);
    const lwMedio = Math.max(0.65 * pt, 0.7 * pt);
    const lwFino = Math.max(0.42 * pt, 0.45 * pt);
    const out = [];
    // Marco exterior en doble línea arquitectónica (perfil perimetral + luz interior).
    out.push({ t: "rect", x: x0, y: y0, w: aw, h: ah, fill: MARCO_FILL, stroke: TINTA, lw: lwGrueso });
    const ix = x0 + marco;
    const iy = y0 + marco;
    const iw = aw - marco * 2;
    const ih = ah - marco * 2;
    out.push({ t: "rect", x: ix, y: iy, w: iw, h: ih, fill: CRISTAL_FILL, stroke: TINTA, lw: lwFino });
    /** Dibuja el bastidor interior de una hoja y un sutil símbolo CAD de cristal en esquina. */
    const hojaBase = (rx, ry, rw, rh, cristalDerecha = false) => {
        out.push({ t: "rect", x: rx, y: ry, w: rw, h: rh, fill: MARCO_FILL, stroke: TINTA, lw: lwMedio });
        const gx = rx + hoja;
        const gy = ry + hoja;
        const gw = Math.max(1 * pt, rw - hoja * 2);
        const gh = Math.max(1 * pt, rh - hoja * 2);
        out.push({ t: "rect", x: gx, y: gy, w: gw, h: gh, fill: CRISTAL_FILL, stroke: TINTA_MEDIA, lw: lwFino });
        // Símbolo técnico de cristal (dos rayitas cortas a 45°; a la derecha si la apertura nace en (0, 0)).
        const s = Math.min(gw, gh) * 0.16;
        if (s > 1.4 * pt) {
            const ox = cristalDerecha ? gx + gw * 0.9 - s * 1.15 : gx + gw * 0.1;
            const oy = gy + gh * 0.1;
            out.push({ t: "line", x1: ox, y1: oy + s, x2: ox + s, y2: oy, stroke: COTA, lw: lwFino * 0.85, round: true, opacity: 0.45 });
            out.push({
                t: "line",
                x1: ox + s * 0.35,
                y1: oy + s * 1.15,
                x2: ox + s * 1.15,
                y2: oy + s * 0.35,
                stroke: COTA,
                lw: lwFino * 0.85,
                round: true,
                opacity: 0.35,
            });
        }
        return { gx, gy, gw, gh };
    };
    /** Letra F centrada en el paño fijo (convención de planos de carpintería). */
    const marcaFijo = (gx, gy, gw, gh) => {
        const size = Math.max(6.5, Math.min(12.5, (Math.min(gw, gh) / pt) * 0.28));
        out.push({
            t: "text",
            x: gx + gw / 2,
            y: gy + gh / 2 + size * pt * 0.36,
            s: "F",
            size,
            bold: true,
            align: "center",
        });
    };
    /** Flecha horizontal técnica indicando el sentido de deslizamiento de una hoja corrediza. */
    const flechaCorrediza = (gx, gy, gw, gh, dir) => {
        const cy = gy + gh / 2;
        const len = Math.min(gw * 0.56, 26 * pt);
        const xStart = gx + gw / 2 - (dir * len) / 2;
        const xEnd = gx + gw / 2 + (dir * len) / 2;
        const head = Math.min(len * 0.34, 4.4 * pt);
        const headY = head * 0.62;
        out.push({ t: "line", x1: xStart, y1: cy, x2: xEnd, y2: cy, stroke: TINTA, lw: lwMedio, round: true });
        out.push({ t: "line", x1: xEnd - dir * head, y1: cy - headY, x2: xEnd, y2: cy, stroke: TINTA, lw: lwMedio, round: true });
        out.push({ t: "line", x1: xEnd - dir * head, y1: cy + headY, x2: xEnd, y2: cy, stroke: TINTA, lw: lwMedio, round: true });
    };
    /** Línea discontinua de apertura arquitectónica (proyectante / batiente). */
    const trazoApertura = (ax, ay, bx, by, gx, gy, gw, gh) => {
        out.push({
            t: "line",
            x1: gx + gw * ax,
            y1: gy + gh * ay,
            x2: gx + gw * bx,
            y2: gy + gh * by,
            stroke: TINTA_MEDIA,
            lw: lwFino * 1.1,
            dash: true,
            opacity: 0.9,
        });
    };
    /** Trazo técnico minimalista de manija/tirador en el borde de apertura. */
    const tiradorTecnico = (mx, cy, alto) => {
        out.push({ t: "line", x1: mx, y1: cy - alto / 2, x2: mx, y2: cy + alto / 2, stroke: TINTA, lw: lwGrueso * 1.15, round: true });
    };
    /** Fila de N hojas: las móviles llevan flecha hacia la fija; las fijas llevan F. */
    const hojasCorredizas = (rx, ry, rw, rh, dirs) => {
        const n = dirs.length;
        const ancho = rw / n;
        for (let i = 0; i < n; i++) {
            const g = hojaBase(rx + ancho * i, ry, ancho, rh);
            const d = dirs[i];
            if (d === 0)
                marcaFijo(g.gx, g.gy, g.gw, g.gh);
            else
                flechaCorrediza(g.gx, g.gy, g.gw, g.gh, d);
        }
    };
    switch (vano.apertura) {
        case "corrediza2":
            hojasCorredizas(ix, iy, iw, ih, [0, -1]);
            break;
        case "corrediza3":
            hojasCorredizas(ix, iy, iw, ih, [0, -1, -1]);
            break;
        case "corrediza4":
            hojasCorredizas(ix, iy, iw, ih, [0, -1, 1, 0]);
            break;
        case "fijo_corrediza": {
            const altoSup = ih * 0.3;
            const gSup = hojaBase(ix, iy, iw, altoSup);
            marcaFijo(gSup.gx, gSup.gy, gSup.gw, gSup.gh);
            // Travesaño horizontal en doble línea arquitectónica.
            const trav = Math.max(0.8 * pt, marco * 0.55);
            out.push({ t: "rect", x: ix, y: iy + altoSup - trav / 2, w: iw, h: trav, fill: MARCO_FILL, stroke: TINTA, lw: lwMedio });
            hojasCorredizas(ix, iy + altoSup + trav / 2, iw, ih - altoSup - trav / 2, [0, -1]);
            break;
        }
        case "proyectante": {
            const g = hojaBase(ix, iy, iw, ih);
            trazoApertura(0, 1, 0.5, 0, g.gx, g.gy, g.gw, g.gh);
            trazoApertura(1, 1, 0.5, 0, g.gx, g.gy, g.gw, g.gh);
            break;
        }
        case "batiente": {
            const g = hojaBase(ix, iy, iw, ih);
            trazoApertura(1, 0, 0, 0.5, g.gx, g.gy, g.gw, g.gh);
            trazoApertura(1, 1, 0, 0.5, g.gx, g.gy, g.gw, g.gh);
            tiradorTecnico(g.gx + Math.max(1.8 * pt, g.gw * 0.08), g.gy + g.gh * 0.5, Math.min(g.gh * 0.16, 6 * pt));
            break;
        }
        case "ducha": {
            const fijoW = iw * 0.45;
            const gFijo = hojaBase(ix, iy, fijoW, ih);
            marcaFijo(gFijo.gx, gFijo.gy, gFijo.gw, gFijo.gh);
            const gPuerta = hojaBase(ix + fijoW, iy, iw - fijoW, ih, true);
            trazoApertura(0, 0, 1, 0.5, gPuerta.gx, gPuerta.gy, gPuerta.gw, gPuerta.gh);
            trazoApertura(0, 1, 1, 0.5, gPuerta.gx, gPuerta.gy, gPuerta.gw, gPuerta.gh);
            tiradorTecnico(gPuerta.gx + gPuerta.gw - Math.max(1.8 * pt, gPuerta.gw * 0.1), gPuerta.gy + gPuerta.gh * 0.5, Math.min(gPuerta.gh * 0.16, 6 * pt));
            break;
        }
        default: {
            const g = hojaBase(ix, iy, iw, ih);
            marcaFijo(g.gx, g.gy, g.gw, g.gh);
        }
    }
    // Cotas arquitectónicas con remates diagonales a 45° (solo en el editor interno).
    if (conMedidas) {
        const tick = 1.6 * pt;
        const yCota = y0 + ah + 5.5 * pt;
        out.push({ t: "line", x1: x0, y1: y0 + ah + 1.5 * pt, x2: x0, y2: yCota + 2 * pt, stroke: COTA, lw: lwFino * 0.8 });
        out.push({ t: "line", x1: x0 + aw, y1: y0 + ah + 1.5 * pt, x2: x0 + aw, y2: yCota + 2 * pt, stroke: COTA, lw: lwFino * 0.8 });
        out.push({ t: "line", x1: x0 - tick, y1: yCota, x2: x0 + aw + tick, y2: yCota, stroke: COTA, lw: lwFino * 0.9 });
        out.push({ t: "line", x1: x0 - tick, y1: yCota + tick, x2: x0 + tick, y2: yCota - tick, stroke: TINTA, lw: lwMedio });
        out.push({ t: "line", x1: x0 + aw - tick, y1: yCota + tick, x2: x0 + aw + tick, y2: yCota - tick, stroke: TINTA, lw: lwMedio });
        out.push({ t: "text", x: x0 + aw / 2, y: yCota + 7 * pt, s: `${medida(ancho0)} m`, size: 7.5, align: "center", muted: true });
        const xCota = x0 + aw + 5.5 * pt;
        out.push({ t: "line", x1: x0 + aw + 1.5 * pt, y1: y0, x2: xCota + 2 * pt, y2: y0, stroke: COTA, lw: lwFino * 0.8 });
        out.push({ t: "line", x1: x0 + aw + 1.5 * pt, y1: y0 + ah, x2: xCota + 2 * pt, y2: y0 + ah, stroke: COTA, lw: lwFino * 0.8 });
        out.push({ t: "line", x1: xCota, y1: y0 - tick, x2: xCota, y2: y0 + ah + tick, stroke: COTA, lw: lwFino * 0.9 });
        out.push({ t: "line", x1: xCota - tick, y1: y0 + tick, x2: xCota + tick, y2: y0 - tick, stroke: TINTA, lw: lwMedio });
        out.push({ t: "line", x1: xCota - tick, y1: y0 + ah + tick, x2: xCota + tick, y2: y0 + ah - tick, stroke: TINTA, lw: lwMedio });
        out.push({ t: "text", x: xCota + 3 * pt, y: y0 + ah / 2 + 2.5 * pt, s: `${medida(alto0)} m`, size: 7.5, align: "left", muted: true });
    }
    return out;
}
/** Descripciones que nunca llevan croquis: no tienen apertura que dibujar (la línea sí se cobra). */
const SIN_DIBUJO = /baranda|parapeto|muro\s+cortina|celos[ií]a|techo/i;
/** Verdadero si la línea no se dibuja en el anexo de croquis. */
function sinDibujo(descripcion) {
    return SIN_DIBUJO.test(descripcion);
}
/** Título (hasta la primera coma) y detalle de una descripción, sin medidas. */
function partirDescripcion(descripcion) {
    const texto = sinMedidas(descripcion);
    const i = texto.indexOf(", ");
    if (i <= 0)
        return { titulo: texto, detalle: "" };
    const resto = texto.slice(i + 2).trim();
    return { titulo: texto.slice(0, i), detalle: resto ? resto.charAt(0).toUpperCase() + resto.slice(1) : "" };
}
/** Código de la tarjeta: letra por tipo (V ventana, M mampara o ducha, P puerta) y número de línea ("V-02"). */
function codigoVano(descripcion, apertura, n) {
    const letra = apertura === "ducha" || /mampara|ducha/i.test(descripcion) ? "M" : /puerta/i.test(descripcion) ? "P" : "V";
    return letra + "-" + String(n).padStart(2, "0");
}
/**
 * Croquis de la hoja 2: trazo de un solo color (`stroke: "ink"`, el llamador lo traduce), sin relleno,
 * sin cotas y con la proporción nominal de la apertura. Marco, divisiones, F en paño fijo, flechas en
 * hojas corredizas y trazos discontinuos en las que abaten o proyectan.
 * @param lw grosor del trazo en las unidades del llamador
 * @param fs tamaño de la letra F en las unidades del llamador
 */
function croquisPrimitivas(vano, x, y, w, h, lw, fs) {
    const [nw, nh] = NOMINAL[vano.apertura] ?? [1.4, 1];
    const escala = Math.min(w / nw, h / nh);
    const aw = nw * escala;
    const ah = nh * escala;
    const x0 = x + (w - aw) / 2;
    const y0 = y + (h - ah) / 2;
    const out = [{ t: "rect", x: x0, y: y0, w: aw, h: ah, stroke: "ink", lw }];
    const linea = (x1, y1, x2, y2, dash = false) => out.push({ t: "line", x1, y1, x2, y2, stroke: "ink", lw: dash ? lw * 0.7 : lw, dash, round: true });
    const fijo = (cx, cy) => out.push({ t: "text", x: cx, y: cy + fs * 0.36, s: "F", size: fs, bold: true, align: "center" });
    const flecha = (cx, cy, largo, dir) => {
        const a = cx - (dir * largo) / 2;
        const b = cx + (dir * largo) / 2;
        const p = Math.min(largo * 0.3, ah * 0.18);
        linea(a, cy, b, cy);
        linea(b - dir * p, cy - p * 0.7, b, cy);
        linea(b - dir * p, cy + p * 0.7, b, cy);
    };
    const hojas = (rx, ry, rw, rh, dirs) => {
        const n = dirs.length;
        for (let i = 0; i < n; i++) {
            const cx = rx + (rw / n) * (i + 0.5);
            if (i > 0)
                linea(rx + (rw / n) * i, ry, rx + (rw / n) * i, ry + rh);
            if (dirs[i] === 0)
                fijo(cx, ry + rh / 2);
            else
                flecha(cx, ry + rh / 2, Math.min(rw / n, rh) * 0.5, dirs[i]);
        }
    };
    switch (vano.apertura) {
        case "corrediza2":
            hojas(x0, y0, aw, ah, [0, -1]);
            break;
        case "corrediza3":
            hojas(x0, y0, aw, ah, [0, -1, -1]);
            break;
        case "corrediza4":
            hojas(x0, y0, aw, ah, [0, -1, 1, 0]);
            break;
        case "fijo_corrediza": {
            const sup = ah * 0.3;
            linea(x0, y0 + sup, x0 + aw, y0 + sup);
            fijo(x0 + aw / 2, y0 + sup / 2);
            hojas(x0, y0 + sup, aw, ah - sup, [0, -1]);
            break;
        }
        case "proyectante":
            linea(x0, y0 + ah, x0 + aw / 2, y0, true);
            linea(x0 + aw, y0 + ah, x0 + aw / 2, y0, true);
            break;
        case "batiente":
            linea(x0 + aw, y0, x0, y0 + ah / 2, true);
            linea(x0 + aw, y0 + ah, x0, y0 + ah / 2, true);
            break;
        case "ducha": {
            const f = aw * 0.45;
            linea(x0 + f, y0, x0 + f, y0 + ah);
            fijo(x0 + f / 2, y0 + ah / 2);
            linea(x0 + f, y0, x0 + aw, y0 + ah / 2, true);
            linea(x0 + f, y0 + ah, x0 + aw, y0 + ah / 2, true);
            break;
        }
        default:
            fijo(x0 + aw / 2, y0 + ah / 2);
    }
    return out;
}
