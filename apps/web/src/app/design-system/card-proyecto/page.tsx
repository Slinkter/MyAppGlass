import type { Metadata } from "next";
import { ProjectCardLabScreen } from "@/screens/DesignSystem/ProjectCardLabScreen";
import ComponentErrorBoundary from "@/shared/components/ComponentErrorBoundary";

export const metadata: Metadata = {
  title: "Laboratorio ProjectCard (10 diseños) | Glass & Aluminum Company S.A.C.",
  description: "Comparador aislado de 10 diseños modernos para la tarjeta de proyectos sin afectar el catálogo actual.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return (
    <ComponentErrorBoundary>
      <ProjectCardLabScreen />
    </ComponentErrorBoundary>
  );
}
