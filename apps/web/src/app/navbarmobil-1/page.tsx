import { Metadata } from "next";
import { NavbarLabScreen } from "@/screens/NavbarLab";
import ComponentErrorBoundary from "@/shared/components/ComponentErrorBoundary";

export const metadata: Metadata = {
  title: "Prueba de navbar móvil 1 | Glass & Aluminum Company S.A.C.",
  description: "Variante 1 de navbar móvil para revisión interna.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return (
    <ComponentErrorBoundary>
      <NavbarLabScreen variant={1} />
    </ComponentErrorBoundary>
  );
}
