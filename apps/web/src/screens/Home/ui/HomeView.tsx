import React from "react";
import dynamic from "next/dynamic";
import { Box, VStack } from "@chakra-ui/react";
import type { Project, Service } from "@/shared/api/firebase/types";
import LandingPageSection from "@features/home/components/hero/LandingPageSection";
import FeaturesSection from "@features/home/components/features/FeaturesSection";
import ServiceList from "@/entities/service/ui/ServiceList";
import AnchorScrollFix from "@features/home/components/AnchorScrollFix";

// Secciones bajo el pliegue: carga diferida en chunks separados (conservando SSR en el export
// estático) para reducir TBT/LCP inicial en móvil 360 px.
const ProjectsList = dynamic(() => import("@/entities/project/ui/ProjectsList"));
const ClientsSection = dynamic(() => import("@features/home/components/clients/ClientsSection"));
const StoreSection = dynamic(() => import("@/widgets/StoreSection/StoreSection"));

export interface HomeViewProps {
    initialServices?: Service[];
    initialProjects?: Project[];
}

const HomeView: React.FC<HomeViewProps> = React.memo(({ initialServices, initialProjects }) => {
    return (
        <VStack gap={{ base: "16", md: "24" }} w="full" align="stretch">
            <AnchorScrollFix />
            {/* 1. Hero */}
            <LandingPageSection />

            {/* 2. Beneficios (8 tarjetas) */}
            <Box
                id="beneficios"
                as="section"
                aria-labelledby="beneficios-titulo"
                css={{ contentVisibility: "auto", containIntrinsicSize: "auto 640px" }}
            >
                <FeaturesSection />
            </Box>

            {/* 3. Servicios */}
            <Box
                id="servicios"
                as="section"
                scrollMarginTop={{ base: "20", md: "24" }}
                css={{ contentVisibility: "auto", containIntrinsicSize: "auto 1200px" }}
            >
                <ServiceList initialData={initialServices} headingAs="h2" motion="default" pageSize={13} />
            </Box>

            {/* 4. Proyectos (portafolio de obras) */}
            <Box
                id="proyectos"
                as="section"
                scrollMarginTop={{ base: "20", md: "24" }}
                css={{ contentVisibility: "auto", containIntrinsicSize: "auto 1100px" }}
            >
                <ProjectsList initialData={initialProjects} headingAs="h2" motion="cine" />
            </Box>

            {/* 5. Clientes */}
            <Box
                id="clientes"
                as="section"
                css={{ contentVisibility: "auto", containIntrinsicSize: "auto 520px" }}
            >
                <ClientsSection />
            </Box>

            {/* 6. Ubicación */}
            <Box
                id="ubicacion"
                as="section"
                css={{ contentVisibility: "auto", containIntrinsicSize: "auto 680px" }}
            >
                <StoreSection initialProjects={initialProjects} />
            </Box>
        </VStack>
    );
});

HomeView.displayName = "HomeView";

export default HomeView;
