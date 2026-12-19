"use client";

/**
 * @file FeaturesSection.tsx
 * @description Container component that renders the list of company services/benefits.
 * @module home/components
 */

import { SITE_URL } from "@/shared/config/companyData";
import React from "react";
import { useBreakpointValue } from "@chakra-ui/react";
import ItemGridLayout from "@/shared/components/Layout/ItemGridLayout";
import { getFeatures } from "@features/home/services/featureService";
import FeatureCard from "./FeatureCard";

/**
 * @component FeaturesSection
 * @description Sección de "Beneficios" o características en la página principal.
 * Carga dinámicamente las características y sus iconos asociados.
 *
 * @returns {JSX.Element} Sección de beneficios renderizada.
 */

const FeaturesSection: React.FC = React.memo(() => {
  const { features, iconMap } = getFeatures();
  // Columnas reales de la cuadrícula: el retraso se cuenta dentro de la fila, no sobre las 8 tarjetas.
  const cols = useBreakpointValue({ base: 1, sm: 2, lg: 4 }) ?? 1;

  return (
    <ItemGridLayout
      motion="cine"
      eyebrow="POR QUÉ ELEGIRNOS"
      title="BENEFICIOS"
      subtitle="Calidad, cumplimiento y respaldo en cada etapa de su proyecto."
      headingAs="h2"
      headingId="beneficios-titulo"
      seoTitle="Nuestros Beneficios - Glass & Aluminum Company S.A.C."
      seoDescription="Conozca por qué somos los líderes en vidriería y aluminio. Calidad, garantía y puntualidad."
      seoCanonicalUrl={`${SITE_URL}/beneficios`}
      columns={{ base: 1, sm: 2, lg: 4 }}
      gap={{ base: "4", md: "5" }}
      equalRows
      containerProps={{ mt: 0, pt: { base: "4", md: "6" } }}
    >
      {features.map((feature, index) => {
        const FeatureIcon = iconMap[feature.iconName];
        return (
          <ItemGridLayout.Item key={feature.id} delay={cols > 1 ? Math.min(index % cols, 3) * 0.06 : 0}>
            <FeatureCard
              heading={feature.heading}
              icon={FeatureIcon ? <FeatureIcon /> : null}
              description={feature.description}
            />
          </ItemGridLayout.Item>
        );
      })}
    </ItemGridLayout>
  );
});

FeaturesSection.displayName = "FeaturesSection";

export default FeaturesSection;
