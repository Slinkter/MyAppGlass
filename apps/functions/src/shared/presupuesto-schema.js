/* eslint-disable */
// GENERADO desde packages/shared/src/schemas/presupuesto-schema.ts. No editar: correr `pnpm run shared:sync`.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.presupuestoSchema = exports.presupuestoClienteSchema = exports.presupuestoItemSchema = exports.setAdminRoleInputSchema = exports.generarPdfInputSchema = exports.cambiarEtapaInputSchema = exports.cambiarEstadoInputSchema = exports.guardarPresupuestoInputSchema = exports.clienteLibreSchema = exports.presupuestoItemInputSchema = exports.vanoSchema = exports.vidrioColorSchema = exports.perfilColorSchema = exports.APERTURA_LABELS = exports.aperturaSchema = exports.PRESUPUESTO_CATEGORIA_LABELS = exports.categoriaPresupuestoSchema = exports.PRESUPUESTO_CATEGORIAS = exports.MAX_ITEMS_PRESUPUESTO = exports.VALIDEZ_DIAS_DEFECTO = exports.NUMERO_PRESUPUESTO_REGEX = exports.ETAPA_PRESUPUESTO_DEFECTO = exports.ETAPA_PRESUPUESTO_LABELS = exports.ETAPAS_PRESUPUESTO = exports.etapaPresupuestoSchema = exports.TRANSICIONES_PRESUPUESTO = exports.ESTADO_PRESUPUESTO_LABELS = exports.estadoPresupuestoSchema = exports.UNIDAD_LABELS = exports.unidadSchema = void 0;
exports.puedeCambiarEstado = puedeCambiarEstado;
exports.puedeCambiarEtapa = puedeCambiarEtapa;
/**
 * @file presupuesto-schema.ts
 * @description Contrato del presupuesto formal (colección `presupuestos`, id PRES-0001).
 * Lo validan las Cloud Functions callables y lo consume el panel /admin.
 * El cliente nunca envía importes ni totales: los calcula la function.
 */
const zod_1 = require("zod");
/** Unidades de venta. En pantalla: m², ml, und. */
exports.unidadSchema = zod_1.z.enum(["m2", "ml", "unidad", "barra", "plancha", "kg", "servicio"]);
exports.UNIDAD_LABELS = {
    m2: "m²",
    ml: "ml",
    unidad: "und",
    barra: "barra",
    plancha: "plancha",
    kg: "kg",
    servicio: "servicio",
};
exports.estadoPresupuestoSchema = zod_1.z.enum(["borrador", "enviado", "aprobado", "rechazado"]);
exports.ESTADO_PRESUPUESTO_LABELS = {
    borrador: "Borrador",
    enviado: "Enviado",
    aprobado: "Aprobado",
    rechazado: "Rechazado",
};
/** Cambios de estado permitidos. `aprobado` y `rechazado` son finales. */
exports.TRANSICIONES_PRESUPUESTO = {
    borrador: ["enviado"],
    enviado: ["aprobado", "rechazado"],
    aprobado: [],
    rechazado: [],
};
function puedeCambiarEstado(desde, hacia) {
    return exports.TRANSICIONES_PRESUPUESTO[desde].includes(hacia);
}
/**
 * Etapa del servicio (ADR 0010): el avance del trabajo se guarda en el registro y no se imprime en la hoja.
 * Es independiente del estado del presupuesto (borrador, enviado, aprobado, rechazado).
 */
exports.etapaPresupuestoSchema = zod_1.z.enum(["visita_tecnica", "presupuesto", "instalacion", "entregado"]);
/** Orden de las etapas, de la primera a la última. */
exports.ETAPAS_PRESUPUESTO = exports.etapaPresupuestoSchema.options;
exports.ETAPA_PRESUPUESTO_LABELS = {
    visita_tecnica: "Visita técnica",
    presupuesto: "Presupuesto",
    instalacion: "Fecha de instalación",
    entregado: "Entregado",
};
/** Etapa con la que nace un presupuesto: la visita técnica ya ocurrió y se está cotizando. */
exports.ETAPA_PRESUPUESTO_DEFECTO = "presupuesto";
/** La instalación y la entrega solo corren con el presupuesto aprobado; uno rechazado ya no avanza. */
function puedeCambiarEtapa(estado, etapa) {
    if (estado === "rechazado")
        return false;
    if (etapa === "instalacion" || etapa === "entregado")
        return estado === "aprobado";
    return true;
}
exports.NUMERO_PRESUPUESTO_REGEX = /^PRES-\d{4,}$/;
const numeroSchema = zod_1.z.string().regex(exports.NUMERO_PRESUPUESTO_REGEX, "Número de presupuesto no válido");
/** Regla de negocio: el presupuesto vale 24 horas (1 día). */
exports.VALIDEZ_DIAS_DEFECTO = 1;
exports.MAX_ITEMS_PRESUPUESTO = 100;
/** 13 categorías oficiales de servicio + "otros" para ítems libres o accesorios. */
exports.PRESUPUESTO_CATEGORIAS = [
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
];
exports.categoriaPresupuestoSchema = zod_1.z.enum(exports.PRESUPUESTO_CATEGORIAS);
exports.PRESUPUESTO_CATEGORIA_LABELS = {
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
exports.aperturaSchema = zod_1.z.enum([
    "fija",
    "corrediza2",
    "corrediza3",
    "corrediza4",
    "fijo_corrediza",
    "proyectante",
    "batiente",
    "ducha",
]);
exports.APERTURA_LABELS = {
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
exports.perfilColorSchema = zod_1.z.enum(["negro", "mate", "blanco", "madera", "champagne"]);
exports.vidrioColorSchema = zod_1.z.enum(["incoloro", "bronce", "gris"]);
/** Medidas y apertura de una abertura; opcional, solo para dibujarla en la hoja. */
exports.vanoSchema = zod_1.z.object({
    anchoM: zod_1.z.number().positive().max(20),
    altoM: zod_1.z.number().positive().max(20),
    apertura: exports.aperturaSchema,
    perfil: exports.perfilColorSchema.optional(),
    vidrio: exports.vidrioColorSchema.optional(),
});
/** Línea tal como la envía el panel. */
exports.presupuestoItemInputSchema = zod_1.z.object({
    productoId: zod_1.z.string().min(1).max(128).optional(),
    categoria: exports.categoriaPresupuestoSchema.optional(),
    /** Solo para líneas escritas a mano; si hay `productoId`, manda la categoría del catálogo. */
    tipo: zod_1.z.enum(["producto", "servicio"]).optional(),
    descripcion: zod_1.z.string().trim().min(2, "Describa el ítem").max(300, "Máximo 300 caracteres"),
    unidad: exports.unidadSchema,
    cantidad: zod_1.z.number().positive("La cantidad debe ser mayor a 0").max(1000000),
    precioUnitario: zod_1.z.number().nonnegative("El precio no puede ser negativo").max(10000000),
    vano: exports.vanoSchema.optional(),
});
/** Datos del cliente escritos en la hoja: todos opcionales, pueden quedar en blanco. */
exports.clienteLibreSchema = zod_1.z.object({
    fullName: zod_1.z.string().trim().max(120).optional().default(""),
    dniRuc: zod_1.z.string().trim().max(20).optional().default(""),
    contactName: zod_1.z.string().trim().max(120).optional().default(""),
    phone: zod_1.z.string().trim().max(30).optional().default(""),
    email: zod_1.z.string().trim().max(120).optional().default(""),
    address: zod_1.z.string().trim().max(200).optional().default(""),
    district: zod_1.z.string().trim().max(60).optional().default(""),
});
/** Entrada de `guardarPresupuesto`. Sin `numero` crea; con `numero` edita un borrador. */
exports.guardarPresupuestoInputSchema = zod_1.z.object({
    numero: numeroSchema.optional(),
    /** Cliente del directorio (opcional): si viene, se copian sus datos y los escritos en `cliente` los pisan. */
    clienteId: zod_1.z.string().max(128).optional().default(""),
    /** Datos escritos directamente en la hoja; pueden estar vacíos. */
    cliente: exports.clienteLibreSchema.optional(),
    items: zod_1.z
        .array(exports.presupuestoItemInputSchema)
        .min(1, "Agregue al menos un ítem")
        .max(exports.MAX_ITEMS_PRESUPUESTO, `Máximo ${exports.MAX_ITEMS_PRESUPUESTO} ítems`),
    validezDias: zod_1.z.number().int().min(1, "Mínimo 1 día").max(90, "Máximo 90 días"),
    notas: zod_1.z.string().trim().max(1000, "Máximo 1000 caracteres").optional().default(""),
});
/** Entrada de `cambiarEstadoPresupuesto`. */
exports.cambiarEstadoInputSchema = zod_1.z.object({
    numero: numeroSchema,
    estado: zod_1.z.enum(["enviado", "aprobado", "rechazado"]),
});
/** Entrada de `cambiarEtapaPresupuesto`. */
exports.cambiarEtapaInputSchema = zod_1.z.object({
    numero: numeroSchema,
    etapa: exports.etapaPresupuestoSchema,
});
/** Entrada de `generarPresupuestoPdf`. */
exports.generarPdfInputSchema = zod_1.z.object({ numero: numeroSchema });
/** Entrada de `setAdminRole`. */
exports.setAdminRoleInputSchema = zod_1.z.object({
    email: zod_1.z.string().trim().toLowerCase().email("Correo no válido").max(254),
    admin: zod_1.z.boolean(),
});
/** Línea guardada: la function agrega tipo, sku e importe. */
exports.presupuestoItemSchema = exports.presupuestoItemInputSchema.extend({
    sku: zod_1.z.string().optional(),
    tipo: zod_1.z.enum(["producto", "servicio"]),
    importe: zod_1.z.number().nonnegative(),
});
/** Copia de los datos del cliente tomada al guardar el presupuesto. */
exports.presupuestoClienteSchema = zod_1.z.object({
    fullName: zod_1.z.string().optional().default(""),
    dniRuc: zod_1.z.string().optional().default(""),
    contactName: zod_1.z.string().optional().default(""),
    phone: zod_1.z.string().optional().default(""),
    email: zod_1.z.string().optional().default(""),
    address: zod_1.z.string().optional().default(""),
    district: zod_1.z.string().optional().default(""),
});
const EMPTY_CLIENTE = {
    fullName: "",
    dniRuc: "",
    contactName: "",
    phone: "",
    email: "",
    address: "",
    district: "",
};
/** Documento `presupuestos/{numero}` tal como lo lee el panel. Las fechas son Timestamp de Firestore. */
exports.presupuestoSchema = zod_1.z.object({
    numero: numeroSchema,
    estado: exports.estadoPresupuestoSchema,
    /** Etapa del servicio; los presupuestos anteriores a ADR 0010 no la tienen. */
    etapa: exports.etapaPresupuestoSchema.optional(),
    etapaEl: zod_1.z.any().nullable().optional(),
    clienteId: zod_1.z.string().optional().default(""),
    cliente: exports.presupuestoClienteSchema.optional().default(EMPTY_CLIENTE),
    items: zod_1.z.array(exports.presupuestoItemSchema),
    subtotal: zod_1.z.number(),
    igv: zod_1.z.number(),
    total: zod_1.z.number(),
    igvRate: zod_1.z.number(),
    moneda: zod_1.z.literal("PEN"),
    validezDias: zod_1.z.number(),
    venceEl: zod_1.z.any().nullable().optional(),
    notas: zod_1.z.string().optional().default(""),
    pdf: zod_1.z
        .object({ path: zod_1.z.string(), version: zod_1.z.number(), generadoEl: zod_1.z.any().optional() })
        .nullable()
        .optional(),
    creadoPor: zod_1.z.string().optional(),
    actualizadoPor: zod_1.z.string().optional(),
    createdAt: zod_1.z.any().optional(),
    updatedAt: zod_1.z.any().optional(),
    enviadoEl: zod_1.z.any().nullable().optional(),
    resueltoEl: zod_1.z.any().nullable().optional(),
});
