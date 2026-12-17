/**
 * @file presupuesto-schema.ts
 * @description Contrato del presupuesto formal (colección `presupuestos`, id PRES-0001).
 * Lo validan las Cloud Functions callables y lo consume el panel /admin.
 * El cliente nunca envía importes ni totales: los calcula la function.
 */
import { z } from "zod";

/** Unidades de venta. En pantalla: m², ml, und. */
export const unidadSchema = z.enum(["m2", "ml", "unidad", "barra", "plancha", "kg", "servicio"]);
export type Unidad = z.infer<typeof unidadSchema>;

export const UNIDAD_LABELS: Record<Unidad, string> = {
  m2: "m²",
  ml: "ml",
  unidad: "und",
  barra: "barra",
  plancha: "plancha",
  kg: "kg",
  servicio: "servicio",
};

export const estadoPresupuestoSchema = z.enum(["borrador", "enviado", "aprobado", "rechazado"]);
export type EstadoPresupuesto = z.infer<typeof estadoPresupuestoSchema>;

export const ESTADO_PRESUPUESTO_LABELS: Record<EstadoPresupuesto, string> = {
  borrador: "Borrador",
  enviado: "Enviado",
  aprobado: "Aprobado",
  rechazado: "Rechazado",
};

/** Cambios de estado permitidos. `aprobado` y `rechazado` son finales. */
export const TRANSICIONES_PRESUPUESTO: Record<EstadoPresupuesto, readonly EstadoPresupuesto[]> = {
  borrador: ["enviado"],
  enviado: ["aprobado", "rechazado"],
  aprobado: [],
  rechazado: [],
};

export function puedeCambiarEstado(desde: EstadoPresupuesto, hacia: EstadoPresupuesto): boolean {
  return TRANSICIONES_PRESUPUESTO[desde].includes(hacia);
}

/**
 * Etapa del servicio (ADR 0010): el avance del trabajo se guarda en el registro y no se imprime en la hoja.
 * Es independiente del estado del presupuesto (borrador, enviado, aprobado, rechazado).
 */
export const etapaPresupuestoSchema = z.enum(["visita_tecnica", "presupuesto", "instalacion", "entregado"]);
export type EtapaPresupuesto = z.infer<typeof etapaPresupuestoSchema>;

/** Orden de las etapas, de la primera a la última. */
export const ETAPAS_PRESUPUESTO = etapaPresupuestoSchema.options;

export const ETAPA_PRESUPUESTO_LABELS: Record<EtapaPresupuesto, string> = {
  visita_tecnica: "Visita técnica",
  presupuesto: "Presupuesto",
  instalacion: "Fecha de instalación",
  entregado: "Entregado",
};

/** Etapa con la que nace un presupuesto: la visita técnica ya ocurrió y se está cotizando. */
export const ETAPA_PRESUPUESTO_DEFECTO: EtapaPresupuesto = "presupuesto";

/** La instalación y la entrega solo corren con el presupuesto aprobado; uno rechazado ya no avanza. */
export function puedeCambiarEtapa(estado: EstadoPresupuesto, etapa: EtapaPresupuesto): boolean {
  if (estado === "rechazado") return false;
  if (etapa === "instalacion" || etapa === "entregado") return estado === "aprobado";
  return true;
}

export const NUMERO_PRESUPUESTO_REGEX = /^PRES-\d{4,}$/;
const numeroSchema = z.string().regex(NUMERO_PRESUPUESTO_REGEX, "Número de presupuesto no válido");

/** Regla de negocio: el presupuesto vale 24 horas (1 día). */
export const VALIDEZ_DIAS_DEFECTO = 1;
export const MAX_ITEMS_PRESUPUESTO = 100;

/** 13 categorías oficiales de servicio + "otros" para ítems libres o accesorios. */
export const PRESUPUESTO_CATEGORIAS = [
  "ventana",
  "mampara",
  "ducha",
  "pvidrio",
  "pserie",
  "parapeto",
  "baranda",
  "balcones",
  "techo",
  "celosias",
  "espejos",
  "frenos-hidraulicos",
  "mantenimiento",
  "otros",
] as const;

export const categoriaPresupuestoSchema = z.enum(PRESUPUESTO_CATEGORIAS);
export type PresupuestoCategoria = z.infer<typeof categoriaPresupuestoSchema>;

export const PRESUPUESTO_CATEGORIA_LABELS: Record<PresupuestoCategoria, string> = {
  ventana: "Ventanas",
  mampara: "Mamparas",
  ducha: "Puertas de ducha",
  pvidrio: "Puertas de vidrio",
  pserie: "Puertas de aluminio",
  parapeto: "Parapetos",
  baranda: "Barandas",
  balcones: "Balcones",
  techo: "Techos",
  celosias: "Celosías",
  espejos: "Espejos",
  "frenos-hidraulicos": "Frenos hidráulicos",
  mantenimiento: "Mantenimiento",
  otros: "Otros",
};

/** Tipos de apertura de un vano. Definen el dibujo 2D de la hoja A4. */
export const aperturaSchema = z.enum([
  "fija",
  "corrediza2",
  "corrediza3",
  "corrediza4",
  "fijo_corrediza",
  "proyectante",
  "batiente",
  "ducha",
]);
export type Apertura = z.infer<typeof aperturaSchema>;

export const APERTURA_LABELS: Record<Apertura, string> = {
  fija: "Paño fijo",
  corrediza2: "Corrediza 2 hojas",
  corrediza3: "Corrediza 3 hojas",
  corrediza4: "Corrediza 4 hojas",
  fijo_corrediza: "Fijo superior + corrediza",
  proyectante: "Proyectante",
  batiente: "Puerta batiente",
  ducha: "Ducha: fijo + puerta",
};

/** Colores del perfil de aluminio y del vidrio; solo cambian el dibujo, no el precio. */
export const perfilColorSchema = z.enum(["negro", "mate", "blanco", "madera", "champagne"]);
export const vidrioColorSchema = z.enum(["incoloro", "bronce", "gris"]);

/** Medidas y apertura de una abertura; opcional, solo para dibujarla en la hoja. */
export const vanoSchema = z.object({
  anchoM: z.number().positive().max(20),
  altoM: z.number().positive().max(20),
  apertura: aperturaSchema,
  /** Nombre del sistema de catálogo elegido para el plano constructivo (p. ej. "Sistema Nova"). */
  sistema: z.string().trim().max(80).optional(),
  perfil: perfilColorSchema.optional(),
  vidrio: vidrioColorSchema.optional(),
});
export type Vano = z.infer<typeof vanoSchema>;

/** Línea tal como la envía el panel. */
export const presupuestoItemInputSchema = z.object({
  productoId: z.string().min(1).max(128).optional(),
  categoria: categoriaPresupuestoSchema.optional(),
  /** Solo para líneas escritas a mano; si hay `productoId`, manda la categoría del catálogo. */
  tipo: z.enum(["producto", "servicio"]).optional(),
  descripcion: z.string().trim().min(2, "Describa el ítem").max(300, "Máximo 300 caracteres"),
  unidad: unidadSchema,
  cantidad: z.number().positive("La cantidad debe ser mayor a 0").max(1000000),
  precioUnitario: z.number().nonnegative("El precio no puede ser negativo").max(10000000),
  vano: vanoSchema.optional(),
});
export type PresupuestoItemInput = z.infer<typeof presupuestoItemInputSchema>;

/** Datos del cliente escritos en la hoja: todos opcionales, pueden quedar en blanco. */
export const clienteLibreSchema = z.object({
  fullName: z.string().trim().max(120).optional().default(""),
  dniRuc: z.string().trim().max(20).optional().default(""),
  contactName: z.string().trim().max(120).optional().default(""),
  phone: z.string().trim().max(30).optional().default(""),
  email: z.string().trim().max(120).optional().default(""),
  address: z.string().trim().max(200).optional().default(""),
  district: z.string().trim().max(60).optional().default(""),
});
export type ClienteLibre = z.infer<typeof clienteLibreSchema>;

/** Entrada de `guardarPresupuesto`. Sin `numero` crea; con `numero` edita un borrador. */
export const guardarPresupuestoInputSchema = z.object({
  numero: numeroSchema.optional(),
  /** Cliente del directorio (opcional): si viene, se copian sus datos y los escritos en `cliente` los pisan. */
  clienteId: z.string().max(128).optional().default(""),
  /** Datos escritos directamente en la hoja; pueden estar vacíos. */
  cliente: clienteLibreSchema.optional(),
  items: z
    .array(presupuestoItemInputSchema)
    .min(1, "Agregue al menos un ítem")
    .max(MAX_ITEMS_PRESUPUESTO, `Máximo ${MAX_ITEMS_PRESUPUESTO} ítems`),
  validezDias: z.number().int().min(1, "Mínimo 1 día").max(90, "Máximo 90 días"),
  notas: z.string().trim().max(1000, "Máximo 1000 caracteres").optional().default(""),
});
export type GuardarPresupuestoInput = z.input<typeof guardarPresupuestoInputSchema>;

export interface GuardarPresupuestoOutput {
  numero: string;
  estado: EstadoPresupuesto;
  subtotal: number;
  igv: number;
  total: number;
}

/** Entrada de `cambiarEstadoPresupuesto`. */
export const cambiarEstadoInputSchema = z.object({
  numero: numeroSchema,
  estado: z.enum(["enviado", "aprobado", "rechazado"]),
});
export type CambiarEstadoInput = z.infer<typeof cambiarEstadoInputSchema>;

export interface CambiarEstadoOutput {
  numero: string;
  estado: EstadoPresupuesto;
  /** ISO 8601; solo al pasar a `enviado`. */
  venceEl?: string;
}

/** Entrada de `cambiarEtapaPresupuesto`. */
export const cambiarEtapaInputSchema = z.object({
  numero: numeroSchema,
  etapa: etapaPresupuestoSchema,
});
export type CambiarEtapaInput = z.infer<typeof cambiarEtapaInputSchema>;

export interface CambiarEtapaOutput {
  numero: string;
  etapa: EtapaPresupuesto;
  /** ISO 8601 del momento del cambio. */
  etapaEl: string;
}

/** Entrada de `generarPresupuestoPdf`. */
export const generarPdfInputSchema = z.object({ numero: numeroSchema });
export type GenerarPdfInput = z.infer<typeof generarPdfInputSchema>;

export interface GenerarPdfOutput {
  path: string;
  version: number;
}

/** Entrada de `setAdminRole`. */
export const setAdminRoleInputSchema = z.object({
  email: z.string().trim().toLowerCase().email("Correo no válido").max(254),
  admin: z.boolean(),
});
export type SetAdminRoleInput = z.infer<typeof setAdminRoleInputSchema>;

export interface SetAdminRoleOutput {
  uid: string;
  role: "admin" | "cliente";
}

/** Línea guardada: la function agrega tipo, sku e importe. */
export const presupuestoItemSchema = presupuestoItemInputSchema.extend({
  sku: z.string().optional(),
  tipo: z.enum(["producto", "servicio"]),
  importe: z.number().nonnegative(),
});
export type PresupuestoItem = z.infer<typeof presupuestoItemSchema>;

/** Copia de los datos del cliente tomada al guardar el presupuesto. */
export const presupuestoClienteSchema = z.object({
  fullName: z.string().optional().default(""),
  dniRuc: z.string().optional().default(""),
  contactName: z.string().optional().default(""),
  phone: z.string().optional().default(""),
  email: z.string().optional().default(""),
  address: z.string().optional().default(""),
  district: z.string().optional().default(""),
});
export type PresupuestoCliente = z.infer<typeof presupuestoClienteSchema>;

const EMPTY_CLIENTE: PresupuestoCliente = {
  fullName: "",
  dniRuc: "",
  contactName: "",
  phone: "",
  email: "",
  address: "",
  district: "",
};

/** Documento `presupuestos/{numero}` tal como lo lee el panel. Las fechas son Timestamp de Firestore. */
export const presupuestoSchema = z.object({
  numero: numeroSchema,
  estado: estadoPresupuestoSchema,
  /** Etapa del servicio; los presupuestos anteriores a ADR 0010 no la tienen. */
  etapa: etapaPresupuestoSchema.optional(),
  etapaEl: z.any().nullable().optional(),
  clienteId: z.string().optional().default(""),
  cliente: presupuestoClienteSchema.optional().default(EMPTY_CLIENTE),
  items: z.array(presupuestoItemSchema),
  subtotal: z.number(),
  igv: z.number(),
  total: z.number(),
  igvRate: z.number(),
  moneda: z.literal("PEN"),
  validezDias: z.number(),
  venceEl: z.any().nullable().optional(),
  notas: z.string().optional().default(""),
  pdf: z
    .object({ path: z.string(), version: z.number(), generadoEl: z.any().optional() })
    .nullable()
    .optional(),
  creadoPor: z.string().optional(),
  actualizadoPor: z.string().optional(),
  createdAt: z.any().optional(),
  updatedAt: z.any().optional(),
  enviadoEl: z.any().nullable().optional(),
  resueltoEl: z.any().nullable().optional(),
});
export type Presupuesto = z.infer<typeof presupuestoSchema>;
