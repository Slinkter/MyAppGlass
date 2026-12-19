import { Metadata } from "next";
import { ServicesIndexView } from "@/screens/Services";
import { buildPageMetadata } from "@/shared/utils/seoUtils";
import ComponentErrorBoundary from "@/shared/components/ComponentErrorBoundary";
import { getBuildServices } from "@/shared/api/firebase/publicRest";
import { PageTransition } from "@/shared/components/motion/PageTransition";

export const metadata: Metadata = buildPageMetadata({
  title: "Servicios de vidriería y aluminio en La Molina",
  description:
    "Ventanas de aluminio, mamparas, boxes de ducha, puertas de vidrio, parapetos, techos, espejos y mantenimiento. Glass & Aluminum Company S.A.C. en La Molina.",
  path: "/servicios",
});

export default async function Page() {
  const rawServices = await getBuildServices();
  const services = rawServices.map((service) => ({ ...service, gallery: [] }));
  return (
    <PageTransition>
      <ComponentErrorBoundary>
        <ServicesIndexView initialServices={services} />
      </ComponentErrorBoundary>
    </PageTransition>
  );
}
