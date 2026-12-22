import type { Metadata } from "next";
import { ServiceCardLabScreen } from "@/screens/DesignSystem/ServiceCardLabScreen";
import ComponentErrorBoundary from "@/shared/components/ComponentErrorBoundary";

export const metadata: Metadata = {
  title: "Laboratorio ServiceCard (10 variantes) | Glass & Aluminum Company S.A.C.",
  description: "Comparador aislado de 10 variantes modernas para la tarjeta de servicio sin afectar el catálogo actual.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return (
    <ComponentErrorBoundary>
      <ServiceCardLabScreen />
    </ComponentErrorBoundary>
  );
}
