"use client";

import React from "react";
import type { Project as FirestoreProject } from "@/shared/api/firebase/types";
import { SITE_URL } from "@/shared/config/companyData";
import ItemGridLayout from "@/shared/components/Layout/ItemGridLayout";
import { ImmersiveLocationMap } from "@/features/location/ImmersiveLocationMap";

export interface StoreSectionProps {
    initialProjects?: FirestoreProject[];
}

/**
 * Sección de ubicación del home: mapa inmersivo minimalista (antes prototipo B del design system).
 * El mapa ocupa el escenario; la sede, las obras entregadas y el dock inferior flotan encima.
 * @component
 */
const StoreSection: React.FC<StoreSectionProps> = React.memo(({ initialProjects }) => (
    <ItemGridLayout
        motion="cine"
        title="UBICACIÓN"
        subtitle="SEDE PRINCIPAL | PROYECTOS ENTREGADOS"
        seoTitle="Ubicación - Glass & Aluminum Company S.A.C."
        seoDescription="Encuentre nuestra tienda principal en Lima y explore la ubicación de nuestros proyectos de vidriería y aluminio."
        seoCanonicalUrl={`${SITE_URL}/ubicaciones`}
        columns={{ base: 1 }}
        gap="6"
        containerProps={{
            mt: 0,
            py: "14",
        }}
    >
        <ItemGridLayout.Item>
            <ImmersiveLocationMap initialProjects={initialProjects} />
        </ItemGridLayout.Item>
    </ItemGridLayout>
));

StoreSection.displayName = "StoreSection";

export default StoreSection;
