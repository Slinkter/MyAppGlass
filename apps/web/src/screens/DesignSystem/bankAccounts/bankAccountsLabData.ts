/**
 * @file bankAccountsLabData.ts
 * @description Catálogo de las 10 variantes del laboratorio de `/cuentas-bancarias`
 * y datos oficiales (políticas comerciales y medios de pago) alineados a `companyData`
 * y `CompanyPoliciesView.tsx`.
 */

export type BankLabVariantId =
  | "editorial-marino"
  | "bento-financiero"
  | "comprobante-caja"
  | "dos-columnas-sticky"
  | "selector-medio-pago"
  | "flujo-tres-pasos"
  | "tarjetas-wallet"
  | "movil-compacta"
  | "corporativo-detracciones"
  | "hero-marino-hielo"
  | "editorial-bento";

export interface BankLabVariantMeta {
  id: BankLabVariantId;
  code: string;
  name: string;
  tagline: string;
  focus: string;
}

export const BANK_LAB_VARIANTS: readonly BankLabVariantMeta[] = [
  {
    id: "editorial-marino",
    code: "01",
    name: "Editorial Marino",
    tagline: "Evolución directa de la página actual con jerarquía Marca v2, logos oficiales y políticas integradas.",
    focus: "Claridad general y confianza",
  },
  {
    id: "bento-financiero",
    code: "02",
    name: "Bento Financiero",
    tagline: "Rejilla asimétrica moderna: QR protagonista, bancos y tarjetas con comisiones a la vista.",
    focus: "Escaneo visual rápido en escritorio",
  },
  {
    id: "comprobante-caja",
    code: "03",
    name: "Ficha Bancaria Oficial",
    tagline: "Formato de hoja estructurada tipo comprobante con filas copiables y cláusulas numeradas.",
    focus: "Sensación formal e institucional",
  },
  {
    id: "dos-columnas-sticky",
    code: "04",
    name: "Dos Columnas Sticky",
    tagline: "Medios de pago a la izquierda y resumen fiscal + políticas + WhatsApp fijos a la derecha.",
    focus: "Acompañar el pago paso a paso",
  },
  {
    id: "selector-medio-pago",
    code: "05",
    name: "Selector Interactivo",
    tagline: "El cliente elige su medio (Yape/Plin, Transferencia o Tarjeta) y ve solo lo que necesita.",
    focus: "Cero sobrecarga cognitiva",
  },
  {
    id: "flujo-tres-pasos",
    code: "06",
    name: "Guía en 3 Pasos",
    tagline: "Secuencia guiada: 1) Elija cómo pagar, 2) Transfiera el 50 % de anticipo, 3) Envíe constancia.",
    focus: "Reducir dudas en clientes nuevos",
  },
  {
    id: "tarjetas-wallet",
    code: "07",
    name: "Tarjetas tipo Wallet",
    tagline: "Cada banco, billetera y tarjeta presentado como credencial estilizada con copia en un toque.",
    focus: "Estética contemporánea y táctil",
  },
  {
    id: "movil-compacta",
    code: "08",
    name: "Compacta Móvil First",
    tagline: "Optimizada para clientes que llegan desde WhatsApp en celular: todo copiable sin scroll largo.",
    focus: "Conversión desde WhatsApp móvil",
  },
  {
    id: "corporativo-detracciones",
    code: "09",
    name: "Corporativo y Empresas",
    tagline: "Prioriza RUC, Factura electrónica, Cuenta de Detracciones (BN) y condiciones contractuales.",
    focus: "Obras, arquitectos y empresas",
  },
  {
    id: "hero-marino-hielo",
    code: "10",
    name: "Hero Marino + Azul Hielo",
    tagline: "Cabecera de alto impacto en marino con todos los logos de pago y bloque inferior en hielo.",
    focus: "Presencia de marca v2 destacada",
  },
  {
    id: "editorial-bento",
    code: "11",
    name: "Editorial Bento Marino",
    tagline: "Combina la cabecera editorial, datos fiscales y políticas de la 01 con la rejilla bento de pagos de la 02.",
    focus: "Equilibrio óptimo: claridad + escaneo rápido",
  },
] as const;

export {
  PAYMENT_POLICIES,
  FISCAL_FIELDS,
  WHATSAPP_PAYMENT_CONFIRM_URL,
  type PaymentPolicyItem,
  type FiscalField,
} from "@/shared/data/bankAccounts";
