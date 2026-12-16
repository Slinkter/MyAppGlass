/**
 * @file company.ts
 * @description Datos de empresa y de pago que se imprimen en la hoja del presupuesto (diseño de Figma).
 * Los datos legales y de contacto salen de `companyData`; aquí solo va lo que la hoja agrega.
 * No dupliques estos valores en otros archivos.
 * @module shared/config
 */
import { ANTICIPO_PCT_DEFECTO, HOJA_GIRO, HOJA_PAGO, VIGENCIA_DIAS_DEFECTO } from "@gya/shared/lib/hoja-presupuesto";
import { companyData, SITE_URL } from "./company-data";

/** Encabezado y pie de la hoja del cliente. La dirección sale de `companyData.direccion` (pendiente de confirmar con el dueño). */
export const SHEET_COMPANY = {
  nombre: companyData.razonSocial,
  giro: HOJA_GIRO,
  ruc: companyData.ruc,
  direccion: companyData.direccion,
  telefono: companyData.whatsappDisplay,
  web: SITE_URL.replace(/^https?:\/\//, ""),
  logo: "/brand/logo-empresa.svg",
  /** La firma lleva el nombre de la empresa, no el de una persona. */
  firmante: companyData.razonSocial,
} as const;

/** Medios de pago de la hoja. Activos en `public/pago/`; el QR de BBVA se genera desde la app del banco. */
export const SHEET_PAYMENT = {
  qr: { src: "/pago/qr-bbva.png", alt: "Código QR para pagar el anticipo" },
  billeteras: {
    yape: { glyph: "/pago/yape-glyph.svg", nombre: "Yape" },
    plin: { src: "/pago/plin.svg", nombre: "Plin" },
  },
  transferencia: {
    ...HOJA_PAGO,
    logo: "/pago/bbva.svg",
  },
} as const;

/** Porcentaje de anticipo por defecto y vigencia por defecto (días), editables en cada presupuesto. */
export const SHEET_DEFAULTS = { anticipoPct: ANTICIPO_PCT_DEFECTO, vigenciaDias: VIGENCIA_DIAS_DEFECTO } as const;
