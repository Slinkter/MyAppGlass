"use client";

import React from "react";
import * as m from "motion/react-m";
import {
  Box,
  Container,
  Flex,
  Heading,
  Text,
  VStack,
} from "@chakra-ui/react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { companyData } from "@/shared/config/companyData";
import { prefetchImageUrl } from "@/shared/utils/localImages";
import type { ServicePageData } from "@/entities/service/model";
import ServiceHeader, { SystemSelector } from "./ServiceHeader";
import { ServiceHeroStage } from "./ServiceHeroStage";
import { ServiceSpecsSection } from "./ServiceSpecsSection";
import { ServiceFaqSection } from "./ServiceFaqSection";

export interface ServicePageLayoutProps {
  pageData: ServicePageData & { about?: { description: string; shortDescription?: string } };
  /** Slug del servicio; decide si el CTA va al cotizador o a WhatsApp. */
  serviceSlug?: string;
}

const SERVICE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const ServicePageLayout: React.FC<ServicePageLayoutProps> = ({
  pageData,
  serviceSlug,
}) => {
  const {
    seo,
    about,
    systems,
    imageLists,
    faqs,
    specs,
    systemSheets,
    coverImage,
  } = pageData;

  const [activeIndex, setActiveIndex] = React.useState(0);
  const [, startTransition] = React.useTransition();

  const activeImageList = React.useMemo(
    () => imageLists[activeIndex] || [],
    [imageLists, activeIndex],
  );
  const activeSystem = React.useMemo(
    () => systems[activeIndex],
    [systems, activeIndex],
  );
  const activeSystemSheet = React.useMemo(() => {
    if (!activeSystem?.label || !systemSheets?.length) return undefined;
    const target = activeSystem.label.trim().toLowerCase();
    return systemSheets.find(
      (sheet) => sheet.nombre.trim().toLowerCase() === target,
    );
  }, [activeSystem, systemSheets]);

  const handleSelect = React.useCallback((index: number) => {
    startTransition(() => {
      setActiveIndex(index);
    });
  }, []);

  // Deja en caché la primera foto de los sistemas vecinos para que el cambio no muestre un hueco.
  React.useEffect(() => {
    const total = imageLists.length;
    if (total < 2) return;
    [1, total - 1].forEach((step) => {
      const src = imageLists[(activeIndex + step) % total]?.[0]?.src;
      if (src) new window.Image().src = prefetchImageUrl(src);
    });
  }, [activeIndex, imageLists]);

  const hasAnyThumbnails = React.useMemo(
    () => imageLists.some((list) => list.length > 1),
    [imageLists],
  );

  const pageTitle = about.title || seo.title;
  const activeSystemLabel = activeSystem?.label || pageTitle;
  // "Ventana Nova"; si el sistema ya nombra el servicio, no se repite.
  const headingTitle = activeSystemLabel.toLowerCase().includes(pageTitle.toLowerCase())
    ? activeSystemLabel
    : `${pageTitle} ${activeSystemLabel}`;
  const ctaWhatsappUrl = `https://wa.me/${companyData.whatsappNumber}?text=${encodeURIComponent(
    `Hola, quisiera asesoría y presupuesto para ${pageTitle} (${activeSystemLabel}).`,
  )}`;

  return (
    <Box bg="bg.page">
      <Container
        maxW="pageWide"
        px="0"
        pt={{ base: "6", md: "3" }}
        pb={{ base: "16", lg: "24" }}
      >
        <VStack gap={{ base: "12", md: "16" }} align="stretch">
          <VStack gap={{ base: "4", md: "5" }} align="stretch">
          <m.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: SERVICE_EASE }}
          >
            <ServiceHeader title={headingTitle} />
          </m.div>

          <m.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.05, ease: SERVICE_EASE }}
          >
            <SystemSelector
              systems={systems}
              activeIndex={activeIndex}
              onSelect={handleSelect}
            />
          </m.div>

          {/* La foto va a todo el ancho en móvil: anula el margen lateral de RootShell. */}
          <m.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.09, ease: SERVICE_EASE }}
          >
          <Box mx={{ base: "-6", md: "0" }}>
          <ServiceHeroStage
            key={activeSystemLabel}
            serviceSlug={serviceSlug}
            serviceTitle={pageTitle}
            systemLabel={activeSystemLabel}
            systemDescription={activeSystem?.description}
            shortDescription={about.shortDescription}
            fullDescription={about.description}
            images={activeImageList}
            coverImage={coverImage}
            activeSystemSheet={activeSystemSheet}
            quoteHref={null}
            ctaHref={ctaWhatsappUrl}
            totalSystems={systems.length}
            reserveThumbColumn={hasAnyThumbnails}
            onPrevSystem={() =>
              handleSelect((activeIndex - 1 + systems.length) % systems.length)
            }
            onNextSystem={() => handleSelect((activeIndex + 1) % systems.length)}
          />
          </Box>
          </m.div>


          </VStack>

          <m.div
            key={activeSystemLabel}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.36, delay: 0.14, ease: SERVICE_EASE }}
          >
            <ServiceSpecsSection
              specs={specs}
              serviceTitle={pageTitle}
              serviceSlug={serviceSlug}
              activeSystemName={activeSystemLabel}
              systemSheet={activeSystemSheet}
            />
          </m.div>

          <ServiceFaqSection faqs={faqs} serviceTitle={pageTitle} />

          {/* Banda de cierre directo por WhatsApp */}
          <Flex
            direction={{ base: "column", md: "row" }}
            justify="space-between"
            align={{ base: "flex-start", md: "center" }}
            gap="4"
            p={{ base: "4", md: "6" }}
            borderRadius="card"
            bg="brand.ink"
            color="white"
            _dark={{ bg: "titanio.800", borderWidth: "1px", borderColor: "titanio.borderStrong" }}
          >
            <VStack align="flex-start" gap="1">
              <Heading
                as="h2"
                fontFamily="heading"
                fontWeight="700"
                fontSize={{ base: "2xl", md: "3xl" }}
                lineHeight="headline"
                letterSpacing="headline"
                color="white"
              >
                ¿Necesita asesoría técnica para su proyecto?
              </Heading>
              <Text fontSize="sm" color="whiteAlpha.900" _dark={{ color: "titanio.textMuted" }}>
                Solo La Molina
              </Text>
            </VStack>
            <Button
              asChild
              variant="whatsapp"
              size="md"
              minH="11"
              px="6"
              borderRadius="full"
              flexShrink={0}
            >
              <a href={ctaWhatsappUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle size={18} aria-hidden="true" />
                Consultar por WhatsApp
              </a>
            </Button>
          </Flex>
        </VStack>
      </Container>
    </Box>
  );
};

export default ServicePageLayout;
