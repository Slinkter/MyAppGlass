import type { Metadata } from "next";
import { ProjectCatalogLabScreen } from "@/screens/DesignSystem/ProjectCatalogLabScreen";
import ComponentErrorBoundary from "@/shared/components/ComponentErrorBoundary";

export const metadata: Metadata = {
  title: "Laboratorio Catálogo de Proyecto (10 variantes) | Glass & Aluminum Company S.A.C.",
  description: "Comparador aislado de 10 variantes modernas para el álbum/catálogo de obra en /proyectos/14.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return (
    <ComponentErrorBoundary>
      <ProjectCatalogLabScreen />
    </ComponentErrorBoundary>
  );
}
