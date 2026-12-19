import { Metadata } from "next";
import { NavbarLabScreen } from "@/screens/NavbarLab";
import ComponentErrorBoundary from "@/shared/components/ComponentErrorBoundary";

export const metadata: Metadata = {
  title: "Prueba de navbar móvil 4 | Glass & Aluminum Company S.A.C.",
  description: "Variante 4 de navbar móvil para revisión interna.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return (
    <ComponentErrorBoundary>
      <NavbarLabScreen variant={4} />
    </ComponentErrorBoundary>
  );
}
