import { Metadata } from "next";
import { ProjectsIndexView } from "@/screens/Projects";
import { buildPageMetadata } from "@/shared/utils/seoUtils";
import ComponentErrorBoundary from "@/shared/components/ComponentErrorBoundary";
import { getBuildProjects } from "@/shared/api/firebase/publicRest";
import { PageTransition } from "@/shared/components/motion/PageTransition";

export const metadata: Metadata = buildPageMetadata({
  title: "Proyectos de vidrio y aluminio en La Molina",
  description:
    "Obras realizadas por Glass & Aluminum Company S.A.C.: ventanas, mamparas y cerramientos de vidrio y aluminio en La Molina y alrededores.",
  path: "/proyectos",
});

export default async function Page() {
  const rawProjects = await getBuildProjects();
  const projects = rawProjects.map((project) => ({ ...project, gallery: [] }));
  return (
    <PageTransition>
      <ComponentErrorBoundary>
        <ProjectsIndexView initialProjects={projects} />
      </ComponentErrorBoundary>
    </PageTransition>
  );
}
