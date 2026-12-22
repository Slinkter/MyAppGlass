import type { Metadata } from "next";
import { ProjectLayoutLabScreen } from "@/screens/DesignSystem/ProjectLayoutLabScreen";
import ComponentErrorBoundary from "@/shared/components/ComponentErrorBoundary";

export const metadata: Metadata = {
  title: "Laboratorio Layout Proyecto (10 estilos) | Glass & Aluminum Company S.A.C.",
  description: "Comparador interactivo de 10 estilos y layouts completos (Glassmorphism, Neon, Bento, Editorial, Brutalismo…) para /proyectos/14.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function Page() {
  return (
    <ComponentErrorBoundary>
      <ProjectLayoutLabScreen />
    </ComponentErrorBoundary>
  );
}
