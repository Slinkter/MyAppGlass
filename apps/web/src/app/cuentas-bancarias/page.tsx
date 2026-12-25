import { Metadata } from "next";
import { BankAccountsView } from "@/screens/Legal";
import { buildPageMetadata } from "@/shared/utils/seoUtils";
import ComponentErrorBoundary from "@/shared/components/ComponentErrorBoundary";
import { PageTransition } from "@/shared/components/motion/PageTransition";

export const metadata: Metadata = buildPageMetadata({
  title: "Cuentas Bancarias Oficiales",
  description:
    "Consulta las cuentas bancarias oficiales (BBVA Perú y Banco de la Nación), pagos por QR (Yape y Plin), tarjetas Visa y Mastercard, RUC y políticas de pago de Glass & Aluminum Company S.A.C.",
  path: "/cuentas-bancarias",
});

export default function Page() {
  return (
    <PageTransition>
      <ComponentErrorBoundary>
        <BankAccountsView />
      </ComponentErrorBoundary>
    </PageTransition>
  );
}
