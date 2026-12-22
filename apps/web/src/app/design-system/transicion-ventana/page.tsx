import type { Metadata } from "next";
import { TransicionVentanaLabScreen } from "@/screens/DesignSystem/TransicionVentanaLabScreen";
import ComponentErrorBoundary from "@/shared/components/ComponentErrorBoundary";

export const metadata: Metadata = {
  title: "Laboratorio de Transición Ventana | Glass & Aluminum Company S.A.C.",
  description: "Comparador interactivo de 10 propuestas de transición escritorio entre la card de Ventana y /servicios/ventana.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return (
    <ComponentErrorBoundary>
      <TransicionVentanaLabScreen />
    </ComponentErrorBoundary>
  );
}
