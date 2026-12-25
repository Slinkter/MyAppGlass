import type { Metadata } from "next";
import { ThemeToggleLabScreen } from "@/screens/DesignSystem";
import ComponentErrorBoundary from "@/shared/components/ComponentErrorBoundary";

export const metadata: Metadata = {
  title: "Laboratorio de Selector de Tema (10 variantes) | Aura Design System",
  description:
    "Diez variantes minimalistas para el selector de modo claro / Titanio Oscuro basadas en el Aura Design System v2.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return (
    <ComponentErrorBoundary>
      <ThemeToggleLabScreen />
    </ComponentErrorBoundary>
  );
}
