/**
 * @file parseOrder.ts
 * @description Lector local del pedido escrito en texto libre ("Cliente Ana Ruiz, Av. X 123. Ventana Nova
 * corrediza de 1.20 x 1.45, 180 soles…"). Reglas simples, sin IA ni red. Solo extrae lo que el texto dice:
 * lo que no entiende (apertura, precio, medidas) lo deja vacío y lo lista en `avisos` para que el
 * vendedor lo revise. Nunca inventa precios ni medidas.
 */
import { APERTURA_LABELS, type Apertura, type Vano } from "@/entities/budget";

export interface ParsedItem {
  tipo: "producto" | "servicio";
  descripcion: string;
  cantidad: number;
  /** Precio unitario en soles; null si el texto no lo dice. */
  precio: number | null;
  vano?: { anchoM: number; altoM: number; apertura: Apertura; perfil?: Vano["perfil"]; vidrio?: Vano["vidrio"] };
}

export interface ParsedOrder {
  cliente: string;
  direccion: string;
  plazo: string;
  items: ParsedItem[];
  avisos: string[];
}

const PRODUCTOS = ["ventana", "mampara", "puerta", "ducha", "baranda", "techo", "box"] as const;
const NUMEROS: Record<string, number> = { un: 1, una: 1, uno: 1, dos: 2, tres: 3, cuatro: 4, cinco: 5, seis: 6 };
const ABREVIATURAS = /\b(Av|Jr|Cal|Psje|Urb|Mz|Lt|Dpto|Nro|Sr|Sra)\./gi;

const num = (s: string) => Number(s.replace(",", "."));
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const medidaTexto = (n: number) => n.toFixed(2).replace(".", ",");

function splitSentences(text: string): string[] {
  const protegido = text.replace(ABREVIATURAS, (m) => m.replace(".", "§"));
  return protegido
    .split(/(?<=[a-záéíóúñ\d])\.\s+(?=[A-ZÁÉÍÓÚÑ])|[\n;]+/)
    .map((s) => s.replace(/§/g, ".").trim().replace(/\.$/, ""))
    .filter(Boolean);
}

function findApertura(s: string): Apertura | null {
  const low = s.toLowerCase();
  if (/ducha/.test(low) && !/corredi/.test(low)) return "ducha";
  if (/fij[oa]\s+superior|fij[oa]\s*\+\s*corredi/.test(low)) return "fijo_corrediza";
  const hojas = /(\d)\s*hojas?/.exec(low);
  if (/corredi/.test(low)) {
    if (hojas?.[1] === "4") return "corrediza4";
    if (hojas?.[1] === "3") return "corrediza3";
    return "corrediza2";
  }
  if (/proyectante/.test(low)) return "proyectante";
  if (/batiente|abatible/.test(low)) return "batiente";
  if (/\bfij[oa]s?\b|pa[ñn]o fijo/.test(low)) return "fija";
  return null;
}

function parseItem(sentence: string, avisos: string[]): ParsedItem | null {
  const low = sentence.toLowerCase();
  const producto = PRODUCTOS.find((p) => new RegExp(`\\b${p}`).test(low));
  const precioM = /(?:s\/\.?\s*(\d+(?:[.,]\d+)?)|(\d+(?:[.,]\d+)?)\s*(?:soles|sol\b))/i.exec(sentence);
  const precio = precioM ? num(precioM[1] ?? precioM[2]) : null;

  // Instalación u otro servicio con precio, sin producto físico.
  if (!producto) {
    const servicio = /^(instalaci[oó]n|flete|transporte|mano de obra)/i.exec(sentence);
    if (servicio && precio !== null) {
      return { tipo: "servicio", descripcion: cap(servicio[1].toLowerCase()), cantidad: 1, precio };
    }
    return null;
  }

  const medidas = /(\d+(?:[.,]\d+)?)\s*(?:m|mts?)?\s*(?:x|×|por)\s*(\d+(?:[.,]\d+)?)/i.exec(sentence);
  let ancho = medidas ? num(medidas[1]) : 0;
  let alto = medidas ? num(medidas[2]) : 0;
  if (ancho > 20 && alto > 20) {
    avisos.push(`${cap(producto)}: las medidas parecen estar en centímetros; las pasé a metros. Revíselas.`);
    ancho /= 100;
    alto /= 100;
  }
  const medidasOk = ancho > 0 && alto > 0 && ancho <= 20 && alto <= 20;
  if (!medidasOk) avisos.push(`${cap(producto)}: no encontré ancho × alto. Complételos en la línea.`);

  let apertura = findApertura(sentence);
  if (!apertura && medidasOk) {
    avisos.push(`${cap(producto)}: no se indicó la apertura; puse paño fijo. Cámbiela si corresponde.`);
    apertura = "fija";
  }

  const cantM = /(\d+|un|una|dos|tres|cuatro|cinco|seis)\s+(?:ventanas|mamparas|puertas|duchas|barandas|techos|unidades|und)\b/i.exec(sentence);
  const cantidad = cantM ? (NUMEROS[cantM[1].toLowerCase()] ?? Number(cantM[1])) : 1;

  const sistema = /sistema\s+([a-z0-9]+(?:\s?\d+)?)/i.exec(sentence)?.[1] ?? /\b(nova|serie\s*\d+)\b/i.exec(sentence)?.[1];
  const ambiente = /\bpara\s+(?:la|el|los|las)\s+([a-záéíóúñ ]+?)(?=[,]|$|\s+\d|\s+aluminio|\s+vidrio)/i.exec(sentence)?.[1]?.trim();
  const color = /(?:aluminio|perfil)\s+(negro|mate|blanco|madera|champagne)/i.exec(sentence)?.[1];
  const vidrioTipo = /\b(templado|laminado|crudo)\b/i.exec(sentence)?.[1];
  const vidrioColor = /\b(incoloro|bronce|gris)\b/i.exec(sentence)?.[1];
  const espesor = /(\d+)\s*mm/i.exec(sentence)?.[1];

  const partes = [
    `${cap(producto)}${sistema ? ` ${cap(sistema)}` : ""}${apertura ? ` ${APERTURA_LABELS[apertura].toLowerCase()}` : ""}${
      medidasOk ? ` ${medidaTexto(ancho)} × ${medidaTexto(alto)} m` : ""
    }`,
    ambiente ? `para ${ambiente}` : "",
    color ? `aluminio ${color.toLowerCase()}` : "",
    vidrioTipo || vidrioColor || espesor
      ? `vidrio ${[vidrioTipo?.toLowerCase(), vidrioColor?.toLowerCase(), espesor ? `${espesor} mm` : ""].filter(Boolean).join(" ")}`
      : "",
  ].filter(Boolean);

  if (precio === null) avisos.push(`${cap(producto)}: no se dijo el precio; quedó en blanco.`);

  return {
    tipo: "producto",
    descripcion: partes.join(", "),
    cantidad,
    precio,
    ...(medidasOk && apertura
      ? {
          vano: {
            anchoM: ancho,
            altoM: alto,
            apertura,
            ...(color ? { perfil: color.toLowerCase() as NonNullable<Vano["perfil"]> } : {}),
            ...(vidrioColor ? { vidrio: vidrioColor.toLowerCase() as NonNullable<Vano["vidrio"]> } : {}),
          },
        }
      : {}),
  };
}

export function parseOrder(text: string): ParsedOrder {
  const out: ParsedOrder = { cliente: "", direccion: "", plazo: "", items: [], avisos: [] };
  splitSentences(text).forEach((sentence) => {
    const cli = /^(?:cliente|se[ñn]ora|se[ñn]or|sra\.?|sr\.?)\s+(.+)$/i.exec(sentence);
    if (cli) {
      const [nombre, ...resto] = cli[1].split(",");
      out.cliente = nombre.trim();
      out.direccion = resto.join(",").trim();
      return;
    }
    const plazo = /(?:instalaci[oó]n|plazo)[^.\d]*?\b(?:en|de)?\s*(\d+\s*(?:d[ií]as?|semanas?)(?:\s*h[aá]biles)?)/i.exec(sentence);
    if (plazo && !/\d\s*(soles|sol\b)|s\//i.test(sentence)) {
      out.plazo = plazo[1];
      return;
    }
    const item = parseItem(sentence, out.avisos);
    if (item) out.items.push(item);
  });
  if (out.items.length === 0) out.avisos.push("No encontré productos en el texto. Revise o agregue las líneas a mano.");
  return out;
}
