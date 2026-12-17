/**
 * @file index.ts
 * @description Modelo del presupuesto formal (PRES-0001). Los tipos y el contrato vienen de
 * `@gya/shared`: son los mismos que validan las Cloud Functions.
 * @module entities/budget/model
 */

export {
  presupuestoSchema,
  guardarPresupuestoInputSchema,
  unidadSchema,
  UNIDAD_LABELS,
  APERTURA_LABELS,
  aperturaSchema,
  ESTADO_PRESUPUESTO_LABELS,
  TRANSICIONES_PRESUPUESTO,
  puedeCambiarEstado,
  etapaPresupuestoSchema,
  ETAPAS_PRESUPUESTO,
  ETAPA_PRESUPUESTO_LABELS,
  ETAPA_PRESUPUESTO_DEFECTO,
  puedeCambiarEtapa,
  VALIDEZ_DIAS_DEFECTO,
  MAX_ITEMS_PRESUPUESTO,
  IGV_RATE,
  calcularTotales,
} from "@/shared/schemas/presupuesto-schema";

export {
  PRESUPUESTO_CATEGORIAS,
  PRESUPUESTO_CATEGORIA_LABELS,
} from "@gya/shared/schemas/presupuesto-schema";
export type { PresupuestoCategoria } from "@gya/shared/schemas/presupuesto-schema";

export type {
  Presupuesto,
  PresupuestoItem,
  PresupuestoItemInput,
  PresupuestoCliente,
  Vano,
  Apertura,
  EstadoPresupuesto,
  Unidad,
  GuardarPresupuestoInput,
  GuardarPresupuestoOutput,
  CambiarEstadoInput,
  CambiarEstadoOutput,
  EtapaPresupuesto,
  CambiarEtapaInput,
  CambiarEtapaOutput,
  GenerarPdfOutput,
  TotalesPresupuesto,
} from "@/shared/schemas/presupuesto-schema";
