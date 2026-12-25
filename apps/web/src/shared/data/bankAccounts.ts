/**
 * @file bank-accounts.ts
 * @description Static data representing the different bank accounts of Glass & Aluminum Company S.A.C..
 * @module data
 */

import bbvaLogo from "@/assets/bbva.svg";
import bnLogo from "@/assets/banconacion.svg";
import { companyData } from "@/shared/config/companyData";

export interface Account {
  label: string;
  value: string;
  note?: string;
}

export interface BankAccount {
  logo: string;
  bankName: string;
  accountType: string;
  logoBg: string;
  accounts: Account[];
}

export interface PaymentPolicyItem {
  id: string;
  badge: string;
  title: string;
  detail: string;
}

export interface FiscalField {
  label: string;
  value: string;
  copyable?: boolean;
}

export const bankAccountsData: BankAccount[] = [
  {
    logo: bbvaLogo.src,
    bankName: "BBVA Perú",
    accountType: "Cuenta Corriente en Soles",
    logoBg: "white",
    accounts: [
      {
        label: "N° Cuenta",
        value: "0011-0106-0100041622",
      },
      {
        label: "CCI",
        value: "011-106-000100041622-20",
      },
    ],
  },
  {
    logo: bnLogo.src,
    bankName: "Banco de la Nación",
    accountType: "Cuenta de Detracciones",
    logoBg: "white",
    accounts: [
      {
        label: "N° Cuenta",
        value: "00-066-173291",
        note: "(Obligatorio para facturas sujetas a detracción)",
      },
    ],
  },
];

/** Políticas comerciales y de pago oficiales de Glass & Aluminum Company S.A.C. */
export const PAYMENT_POLICIES: readonly PaymentPolicyItem[] = [
  {
    id: "pago-50-50",
    badge: "50 / 50",
    title: "Modalidad de pago",
    detail:
      "50 % de anticipo al confirmar el presupuesto y 50 % de saldo al concluir la instalación a su conformidad.",
  },
  {
    id: "comisiones",
    badge: "0 % / +5 %",
    title: "Comisiones por medio",
    detail:
      "Transferencia bancaria, Yape y Plin sin comisión. Pagos con tarjeta Visa o Mastercard tienen recargo administrativo del 5 %.",
  },
  {
    id: "vigencia",
    badge: "24 horas",
    title: "Validez del presupuesto",
    detail:
      "Todo presupuesto mantiene vigencia de 24 horas desde su emisión para asegurar stock y precio acordado.",
  },
  {
    id: "plazo",
    badge: "12 días hábiles",
    title: "Plazo de instalación",
    detail:
      "Tiempo estimado de 12 días hábiles (lunes a viernes, excluyendo feriados) desde la confirmación del anticipo.",
  },
  {
    id: "garantia",
    badge: "3 meses",
    title: "Garantía oficial",
    detail:
      "Garantía de 3 meses en toda venta de productos o instalación. Reclamos justificados hasta 30 días calendario con comprobante.",
  },
  {
    id: "comprobantes",
    badge: "SUNAT",
    title: "Boleta, Factura y Detracción",
    detail:
      "Emitimos Boleta o Factura electrónica. Las facturas sujetas a detracción se abonan en nuestra cuenta del Banco de la Nación.",
  },
] as const;

export const FISCAL_FIELDS: readonly FiscalField[] = [
  { label: "Razón Social", value: companyData.razonSocial, copyable: true },
  { label: "R.U.C.", value: companyData.ruc, copyable: true },
  { label: "Dirección Fiscal", value: companyData.direccion },
  { label: "Correo de Facturación", value: companyData.contactEmail, copyable: true },
] as const;

export const WHATSAPP_PAYMENT_CONFIRM_URL = `https://wa.me/${companyData.whatsappNumber}?text=${encodeURIComponent(
  "Hola, adjunto el comprobante de pago para confirmar mi servicio con Glass & Aluminum Company S.A.C.",
)}`;
