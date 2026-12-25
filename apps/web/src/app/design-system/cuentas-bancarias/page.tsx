import type { Metadata } from "next";
import { BankAccountsLabScreen } from "@/screens/DesignSystem";
import ComponentErrorBoundary from "@/shared/components/ComponentErrorBoundary";

export const metadata: Metadata = {
  title: "Laboratorio de Cuentas Bancarias (10 variantes) | Aura Design System",
  description:
    "Diez variantes de diseño para /cuentas-bancarias usando el Aura Design System v2, íconos oficiales de pago y políticas comerciales.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return (
    <ComponentErrorBoundary>
      <BankAccountsLabScreen />
    </ComponentErrorBoundary>
  );
}
